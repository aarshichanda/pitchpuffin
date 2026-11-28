import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import pkg from "pg";
import crypto from "crypto";
const { Pool } = pkg;

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

async function initDB() {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, name TEXT, email TEXT UNIQUE, password TEXT)`);
    await pool.query(`CREATE TABLE IF NOT EXISTS proposal_requests (id SERIAL PRIMARY KEY, userid INTEGER, yourname TEXT, youremail TEXT, clientname TEXT, projecttitle TEXT, projectdetails TEXT, budget TEXT, timeline TEXT, proposalneededby TEXT, projecttimeline TEXT, status TEXT DEFAULT 'PENDING', date TIMESTAMP DEFAULT NOW())`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS proposalneededby TEXT`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS proposalsize TEXT`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS theme TEXT`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS tone TEXT`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS owndocs TEXT`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS clientdocs TEXT`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS projecttimeline TEXT`);
    await pool.query(`CREATE TABLE IF NOT EXISTS proposal_files (id SERIAL PRIMARY KEY, request_id INTEGER, kind TEXT, filename TEXT, filetype TEXT, filedata TEXT, date TIMESTAMP DEFAULT NOW())`);
    await pool.query(`CREATE TABLE IF NOT EXISTS revisions (id SERIAL PRIMARY KEY, request_id INTEGER, userid INTEGER, message TEXT, status TEXT DEFAULT 'RECEIVED', date TIMESTAMP DEFAULT NOW())`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS revision_count INTEGER DEFAULT 0`);
    console.log("Tables ready");
  } catch (e) { console.error("DB init failed:", e.message); }
}
initDB();

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ msg: "No token" });
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ msg: "Invalid token" }); }
};

function getTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
}

app.post("/api/signup", async (req, res) => {
  const { name, email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  try {
    const r = await pool.query("INSERT INTO users (name, email, password) VALUES ($1,$2,$3) RETURNING id, name, email", [name, email, hash]);
    const token = jwt.sign({ id: r.rows[0].id }, process.env.JWT_SECRET);
    res.json({ token, user: r.rows[0] });
  } catch { res.status(400).json({ msg: "Email already exists" }); }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const r = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
  if (!r.rows[0]) return res.status(400).json({ msg: "User not found" });
  const ok = await bcrypt.compare(password, r.rows[0].password);
  if (!ok) return res.status(400).json({ msg: "Wrong password" });
  const token = jwt.sign({ id: r.rows[0].id }, process.env.JWT_SECRET);
  res.json({ token, user: { name: r.rows[0].name, email } });
});

app.post("/api/request-proposal", auth, async (req, res) => {
  try {
    const body = req.body || {};
    const text = (v) => (v === undefined || v === null ? "" : String(v));
    const listToText = (v) => {
      if (Array.isArray(v)) return v.join(", ");
      if (typeof v === "string") return v;
      return "";
    };
    const yourName = text(body.yourName);
    const yourEmail = text(body.yourEmail);
    const clientName = text(body.clientName);
    const projectTitle = text(body.projectTitle);
    const projectDetails = text(body.projectDetails);
    const budget = text(body.budget);
    const timeline = text(body.timeline);
    const proposalDeadline = text(body.proposalNeededBy || timeline);
    const clientTimeline = text(body.projectTimeline || timeline);
    const proposalSize = text(body.proposalSize) || "Medium 4-6 pages";
    const theme = text(body.theme) || "Let PitchPuffin Decide";
    const tone = text(body.tone) || "English";
    const ownDocsText = listToText(body.ownDocs);
    const clientDocsText = listToText(body.clientDocs);
    if (!yourName || !yourEmail || !clientName || !projectTitle || !projectDetails) {
      return res.status(400).json({ msg: "Missing required fields - Name, Email, Client, Title, Details are required" });
    }
    const r = await pool.query("INSERT INTO proposal_requests (userid, yourname, youremail, clientname, projecttitle, projectdetails, budget, timeline, proposalneededby, projecttimeline, proposalsize, theme, tone, owndocs, clientdocs, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'PENDING') RETURNING *", [req.user.id, yourName, yourEmail, clientName, projectTitle, projectDetails, budget, clientTimeline, proposalDeadline, clientTimeline, proposalSize, theme, tone, ownDocsText, clientDocsText]);
    try {
      const reqId = r.rows[0].id;
      const bodyFiles = body || {};
      for (const f of (bodyFiles.ownDocsFiles || [])) { if (f && f.data) await pool.query("INSERT INTO proposal_files (request_id, kind, filename, filetype, filedata) VALUES ($1,'OWN',$2,$3,$4)", [reqId, f.name || "file", f.type || "", f.data]); }
      for (const f of (bodyFiles.clientDocsFiles || [])) { if (f && f.data) await pool.query("INSERT INTO proposal_files (request_id, kind, filename, filetype, filedata) VALUES ($1,'CLIENT',$2,$3,$4)", [reqId, f.name || "file", f.type || "", f.data]); }
    } catch (fe) { console.error("File save failed:", fe.message); }
    // Email removed - request only appears in Admin
    res.json(r.rows[0]);
  } catch (e) { console.error("REQUEST-PROPOSAL 500:", e.message); res.status(500).json({ msg: "Request failed - " + e.message }); }
});

app.get("/api/my-requests", auth, async (req, res) => {
  const r = await pool.query("SELECT * FROM proposal_requests WHERE userid=$1 ORDER BY date DESC", [req.user.id]);
  res.json(r.rows);
});

app.get("/api/admin/requests", auth, async (req, res) => {
  const r = await pool.query("SELECT * FROM proposal_requests ORDER BY date DESC");
  res.json(r.rows);
});

app.patch("/api/admin/requests/:id", auth, async (req, res) => {
  const { status } = req.body;
  await pool.query("UPDATE proposal_requests SET status=$1 WHERE id=$2", [status, req.params.id]);
  res.json({ msg: "Updated" });
});

app.post("/api/admin/send-proposal-pdf", auth, async (req, res) => {
  const { requestId, pdfFileName, pdfBase64 } = req.body;
  const r = await pool.query("SELECT * FROM proposal_requests WHERE id=$1", [requestId]);
  if (!r.rows[0]) return res.status(404).json({ msg: "Request not found" });
  const p = r.rows[0];
  try {
    const attachments = pdfBase64 ? [{ filename: pdfFileName || "Proposal.pdf", content: Buffer.from(pdfBase64, "base64") }] : [];
    const transporter = getTransporter();
    await transporter.sendMail({ from: `"PitchPuffin" <${process.env.EMAIL_USER}>`, to: p.youremail, subject: `Your Proposal PDF - ${p.projecttitle} for ${p.clientname}`, attachments, text: `Hi ${p.yourname},\n\nYour professional proposal for ${p.clientname} - ${p.projecttitle} is ready.\n\nBudget: ${p.budget}\nProject Timeline: ${p.projecttimeline || p.timeline}\n\nPlease find your proposal PDF attached.\n\nThanks,\nPitchPuffin` });
    await pool.query("UPDATE proposal_requests SET status='SENT' WHERE id=$1", [requestId]);
    res.json({ msg: "PDF proposal email sent" });
  } catch (e) { console.error("Send PDF failed:", e.message); res.status(500).json({ msg: "Email failed - " + e.message }); }
});

app.post("/api/payment/create-order", auth, async (req, res) => {
  const { plan, currency, name, email, phone } = req.body;
  const pricesINR = { single: 499, pro: 1999, agency: 4999 };
  const pricesUSD = { single: 6, pro: 24, agency: 59 };
  const amount = currency === "USD" ? Math.round((pricesUSD[plan] || 6) * 83) : (pricesINR[plan] || 499);
  const txnid = `PP${Date.now()}`;
  const productinfo = plan === "single" ? "Single Proposal" : plan === "pro" ? "Monthly Pro" : "Agency";
  const firstname = (name || "").trim() || "PitchPuffin User";
  const userEmail = (email || "").trim() || "user@pitchpuffin.com";
  const userPhone = (phone || "").trim() || "9999999999";
  const key = process.env.PAYU_MERCHANT_KEY || "";
  const salt = process.env.PAYU_MERCHANT_SALT || "";
  if (!key || !salt) return res.status(500).json({ msg: "PayU keys missing in .env - Add PAYU_MERCHANT_KEY and PAYU_MERCHANT_SALT" });
  const hashString = `${key}|${txnid}|${amount}|${productinfo}|${firstname}|${userEmail}|||||||||||${salt}`;
  const hash = crypto.createHash("sha512").update(hashString).digest("hex");
  res.json({ txnid, amount, productinfo, firstname, email: userEmail, phone: userPhone, key, hash, surl: "http://localhost:5000/api/payment/success", furl: "http://localhost:5000/api/payment/failure", payuUrl: "https://test.payu.in/_payment" });
});

app.post("/api/payment/verify", auth, async (req, res) => {
  const { txnid, status } = req.body;
  if (status === "success") return res.json({ msg: "Payment successful", txnid });
  return res.status(400).json({ msg: "Payment failed" });
});

app.post("/api/payment/success", async (req, res) => { res.redirect("http://localhost:5173/payment-success"); });
app.post("/api/payment/failure", async (req, res) => { res.redirect("http://localhost:5173/payment-failed"); });

app.post("/api/payment/stripe-checkout", auth, async (req, res) => {
  res.json({ msg: "Stripe checkout coming soon - Add STRIPE_SECRET_KEY in .env to enable", currency: "USD" });
});

app.post("/api/forgot-password", async (req, res) => {
  const { email } = req.body;
  const r = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
  if (!r.rows[0]) return res.status(400).json({ msg: "Email not found" });
  const resetToken = jwt.sign({ id: r.rows[0].id }, process.env.JWT_SECRET, { expiresIn: "15m" });
  const resetLink = `http://localhost:5173/reset?token=${resetToken}`;
  // Email removed - no reset email is sent. Admin handles password reset.
  res.json({ msg: "Password reset is handled by Admin - email removed" });
});

app.post("/api/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password=$1 WHERE id=$2", [hash, decoded.id]);
    res.json({ msg: "Password updated" });
  } catch { res.status(400).json({ msg: "Invalid or expired token" }); }
});

app.post("/api/review", auth, async (req, res) => {
  const { requestId, rating, comment } = req.body;
  try {
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS review_rating INTEGER`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS review_comment TEXT`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS review_approved BOOLEAN DEFAULT FALSE`);
    await pool.query("UPDATE proposal_requests SET review_rating=$1, review_comment=$2 WHERE id=$3 AND userid=$4", [rating, comment, requestId, req.user.id]);
    res.json({ msg: "Review saved" });
  } catch (e) { console.error(e.message); res.status(500).json({ msg: "Review failed" }); }
});

app.get("/api/public-reviews", async (req, res) => {
  try {
    const r = await pool.query("SELECT yourname, projecttitle, review_rating, review_comment FROM proposal_requests WHERE review_rating IS NOT NULL AND review_approved = TRUE ORDER BY date DESC LIMIT 9");
    res.json(r.rows);
  } catch { res.json([]); }
});

// Revision and files - for Dashboard revision and Admin PDF download
app.post("/api/revision", auth, async (req, res) => {
  try {
    const { requestId, message } = req.body || {};
    if (!requestId || !message) return res.status(400).json({ msg: "Revision message is required" });
    const check = await pool.query("SELECT * FROM proposal_requests WHERE id=$1 AND userid=$2", [requestId, req.user.id]);
    if (!check.rows[0]) return res.status(404).json({ msg: "Request not found" });
    const rev = await pool.query("INSERT INTO revisions (request_id, userid, message, status) VALUES ($1,$2,$3,'RECEIVED') RETURNING *", [requestId, req.user.id, message]);
    await pool.query("UPDATE proposal_requests SET status='REVISION', revision_count = COALESCE(revision_count,0)+1 WHERE id=$1", [requestId]);
    res.json(rev.rows[0]);
  } catch (e) { console.error("REVISION 500:", e.message); res.status(500).json({ msg: "Revision failed - " + e.message }); }
});

app.get("/api/my-revisions", auth, async (req, res) => {
  try {
    const r = await pool.query("SELECT revisions.*, proposal_requests.projecttitle, proposal_requests.clientname FROM revisions JOIN proposal_requests ON revisions.request_id = proposal_requests.id WHERE revisions.userid=$1 ORDER BY revisions.date DESC", [req.user.id]);
    res.json(r.rows);
  } catch (e) { res.json([]); }
});

app.get("/api/admin/revisions", auth, async (req, res) => {
  try {
    const r = await pool.query("SELECT revisions.*, proposal_requests.projecttitle, proposal_requests.clientname, proposal_requests.yourname, proposal_requests.youremail FROM revisions JOIN proposal_requests ON revisions.request_id = proposal_requests.id ORDER BY revisions.date DESC");
    res.json(r.rows);
  } catch (e) { res.json([]); }
});

app.patch("/api/admin/revisions/:id", auth, async (req, res) => {
  try {
    const { status } = req.body || {};
    await pool.query("UPDATE revisions SET status=$1 WHERE id=$2", [status || "DONE", req.params.id]);
    res.json({ msg: "Revision updated" });
  } catch (e) { res.status(500).json({ msg: "Revision update failed" }); }
});

app.get("/api/admin/files/:requestId", auth, async (req, res) => {
  try {
    const r = await pool.query("SELECT id, kind, filename, filetype FROM proposal_files WHERE request_id=$1 ORDER BY date", [req.params.requestId]);
    res.json(r.rows);
  } catch (e) { res.json([]); }
});

app.get("/api/admin/files/download/:fileId", auth, async (req, res) => {
  try {
    const r = await pool.query("SELECT * FROM proposal_files WHERE id=$1", [req.params.fileId]);
    if (!r.rows[0]) return res.status(404).json({ msg: "File not found" });
    const f = r.rows[0];
    res.setHeader("Content-Type", f.filetype || "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${f.filename}"`);
    res.send(Buffer.from(f.filedata || "", "base64"));
  } catch (e) { res.status(500).json({ msg: "Download failed" }); }
});


// Delete a proposal request - also deletes its files and revisions
app.delete("/api/admin/requests/:id", auth, async (req, res) => {
  try {
    const id = req.params.id;
    await pool.query("DELETE FROM proposal_files WHERE request_id=$1", [id]);
    await pool.query("DELETE FROM revisions WHERE request_id=$1", [id]);
    const r = await pool.query("DELETE FROM proposal_requests WHERE id=$1 RETURNING id", [id]);
    if (!r.rows[0]) return res.status(404).json({ msg: "Request not found" });
    res.json({ msg: "Request deleted" });
  } catch (e) {
    console.error("DELETE REQUEST 500:", e.message);
    res.status(500).json({ msg: "Delete failed - " + e.message });
  }
});

app.delete("/api/admin/revisions/:id", auth, async (req, res) => {
  try {
    const r = await pool.query("DELETE FROM revisions WHERE id=$1 RETURNING id", [req.params.id]);
    if (!r.rows[0]) return res.status(404).json({ msg: "Revision not found" });
    res.json({ msg: "Revision deleted" });
  } catch (e) {
    res.status(500).json({ msg: "Delete failed - " + e.message });
  }
});

app.delete("/api/admin/files/:fileId", auth, async (req, res) => {
  try {
    const r = await pool.query("DELETE FROM proposal_files WHERE id=$1 RETURNING id", [req.params.fileId]);
    if (!r.rows[0]) return res.status(404).json({ msg: "File not found" });
    res.json({ msg: "File deleted" });
  } catch (e) {
    res.status(500).json({ msg: "Delete failed - " + e.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
