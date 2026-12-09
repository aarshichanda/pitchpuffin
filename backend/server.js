import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import pkg from "pg";
import crypto from "crypto";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
const { Pool } = pkg;

dotenv.config();

// Cloudinary configuration
const cloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// Multer memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10,
  },
});

// Upload buffer to Cloudinary, return secure URL
function uploadBufferToCloudinary(buffer, originalName) {
  return new Promise((resolve, reject) => {
    if (!cloudinaryConfigured) return reject(new Error("Cloudinary not configured"));
    const stream = cloudinary.uploader.upload_stream(
      { folder: "pitchpuffin", resource_type: "auto", public_id: `${Date.now()}-${originalName.replace(/[^a-zA-Z0-9.-]/g, "_")}` },
      (err, result) => err ? reject(err) : resolve(result.secure_url)
    );
    stream.end(buffer);
  });
}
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
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS owndocs_urls TEXT`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS clientdocs_urls TEXT`);
    await pool.query(`ALTER TABLE proposal_requests ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW()`);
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

// When EMAIL_RELAY_URL is set (on Render, whose free plan blocks SMTP ports), mail is sent over HTTPS
// to the Vercel function frontend/api/send-email.js. Leave it unset locally to send directly via SMTP.
function getTransporter() {
  const url = process.env.EMAIL_RELAY_URL;
  if (!url) return getSmtpTransporter();
  return {
    async sendMail({ to, subject, text, html, attachments }) {
      const body = {
        to, subject, text, html,
        fromName: "PitchPuffin",
        attachments: (attachments || []).map(a => ({ filename: a.filename, content: Buffer.from(a.content).toString("base64") })),
      };
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-relay-secret": process.env.EMAIL_RELAY_SECRET || "" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(70000),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) throw new Error(`Email relay: ${d.error || `HTTP ${r.status}`}`);
      return d;
    },
  };
}

function getSmtpTransporter() {
  const pass = (process.env.EMAIL_PASS || "").replace(/\s+/g, "");
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.titan.email",
    port: 465,
    secure: true,
    auth: { user: process.env.EMAIL_USER, pass: pass },
    connectionTimeout: 60000,
    greetingTimeout: 30000,
    socketTimeout: 60000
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
  try {
    const { email, password } = req.body;
    const r = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    if (!r.rows[0]) return res.status(400).json({ msg: "User not found" });
    const ok = await bcrypt.compare(password, r.rows[0].password);
    if (!ok) return res.status(400).json({ msg: "Wrong password" });
    const token = jwt.sign({ id: r.rows[0].id }, process.env.JWT_SECRET);
    res.json({ token, user: { name: r.rows[0].name, email } });
  } catch (e) {
    console.error("Login failed:", e.message);
    res.status(500).json({ msg: "Server error. Please try again." });
  }
});

app.post("/api/request-proposal", auth, async (req, res) => {
  const { yourName, yourEmail, clientName, projectTitle, projectDetails, budget, timeline, proposalNeededBy, projectTimeline, proposalSize, theme, tone, ownDocs, clientDocs, ownDocsUrls, clientDocsUrls } = req.body;
  const proposalDeadline = proposalNeededBy || timeline || "";
  const clientTimeline = projectTimeline || timeline || "";
  try {
    let emailToUse = yourEmail;
    try {
      const u = await pool.query("SELECT email FROM users WHERE id=$1", [req.user.id]);
      if (u.rows[0] && u.rows[0].email) emailToUse = u.rows[0].email;
    } catch {}
    const normalizeNames = (arr) => (arr || []).map((x) => typeof x === "string" ? x : (x && x.name) || "").filter(Boolean).join(", ");
    const normalizeUrls = (arr) => (arr || []).map((x) => typeof x === "string" ? x : (x && x.url) || "").filter(Boolean).join(", ");
    const r = await pool.query("INSERT INTO proposal_requests (userid, yourname, youremail, clientname, projecttitle, projectdetails, budget, timeline, proposalneededby, projecttimeline, proposalsize, theme, tone, owndocs, clientdocs, owndocs_urls, clientdocs_urls, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'PENDING') RETURNING *", [req.user.id, yourName, emailToUse, clientName, projectTitle, projectDetails, budget, clientTimeline, proposalDeadline, clientTimeline, proposalSize||"Medium 4-6 pages", theme||"Let PitchPuffin Decide", tone||"English", normalizeNames(ownDocs), normalizeNames(clientDocs), normalizeUrls(ownDocsUrls), normalizeUrls(clientDocsUrls)]);
    try {
      const t = getTransporter();
      await t.sendMail({ from: `"PitchPuffin" <${process.env.EMAIL_USER}>`, to: emailToUse, subject: "Request Received - We Will Send Your Proposal PDF Soon", text: `Hi ${yourName},\n\nWe received your proposal request for ${clientName} - ${projectTitle}.\n\nWe will email your professional PDF proposal by ${proposalDeadline}. Project Timeline for your client: ${clientTimeline}.\n\nThanks,\nPitchPuffin` });
    } catch (e) { console.error("Confirmation email failed:", e.message); }
    res.json({ ...r.rows[0], msg: "Proposal Submitted. We will send your PDF soon." });
  } catch (e) { console.error(e.message); res.status(500).json({ msg: "Request failed" }); }
});

// Upload files to Cloudinary
app.post("/api/upload", auth, upload.array("files", 10), async (req, res) => {
  try {
    if (!cloudinaryConfigured) return res.status(500).json({ msg: "Cloudinary not configured - add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in .env" });
    if (!req.files || req.files.length === 0) return res.status(400).json({ msg: "No files" });
    const files = [];
    for (const f of req.files) {
      const url = await uploadBufferToCloudinary(f.buffer, f.originalname);
      files.push({ name: f.originalname, url });
    }
    res.json({ files });
  } catch (e) { console.error("Upload failed:", e.message); res.status(500).json({ msg: "Upload failed - " + e.message }); }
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
  await pool.query("UPDATE proposal_requests SET status=$1, updated_at=NOW() WHERE id=$2", [status, req.params.id]);
  res.json({ msg: "Updated" });
});

// Delete request
// Admin files - return Cloudinary URLs as file list
app.get("/api/admin/files/:id", auth, async (req, res) => {
  try {
    const r = await pool.query("SELECT owndocs, clientdocs, owndocs_urls, clientdocs_urls FROM proposal_requests WHERE id=$1", [req.params.id]);
    if (!r.rows[0]) return res.json([]);
    const p = r.rows[0];
    const files = [];
    const parseUrls = (val) => {
      if (!val) return [];
      try { const parsed = JSON.parse(val); if (Array.isArray(parsed)) return parsed.map((x) => typeof x === "string" ? x : x.url).filter(Boolean); } catch {}
      return String(val).split(",").map((s) => s.trim()).filter(Boolean);
    };
    const ownUrls = parseUrls(p.owndocs_urls);
    const clientUrls = parseUrls(p.clientdocs_urls);
    const ownNames = (p.owndocs || "").split(",").map(s=>s.trim()).filter(Boolean);
    const clientNames = (p.clientdocs || "").split(",").map(s=>s.trim()).filter(Boolean);
    ownUrls.forEach((url, i) => files.push({ id: `own-${i}`, filename: ownNames[i] || `Your Business File ${i+1}`, url, type: "own" }));
    clientUrls.forEach((url, i) => files.push({ id: `client-${i}`, filename: clientNames[i] || `Client File ${i+1}`, url, type: "client" }));
    res.json(files);
  } catch (e) { console.error("Files failed:", e.message); res.json([]); }
});

// Download Cloudinary file - redirect to Cloudinary URL
app.get("/api/admin/files/download/:fileId", auth, async (req, res) => {
  const requestId = req.query.requestId;
  if (!requestId) return res.status(400).json({ msg: "requestId missing" });
  const r = await pool.query("SELECT owndocs_urls, clientdocs_urls FROM proposal_requests WHERE id=$1", [requestId]);
  if (!r.rows[0]) return res.status(404).json({ msg: "Not found" });
  const p = r.rows[0];
  const ownUrls = (p.owndocs_urls || "").split(",").map(s=>s.trim()).filter(Boolean);
  const clientUrls = (p.clientdocs_urls || "").split(",").map(s=>s.trim()).filter(Boolean);
  let url = null;
  if (req.params.fileId.startsWith("own-")) { const idx = parseInt(req.params.fileId.split("-")[1]||"0"); url = ownUrls[idx]; }
  if (req.params.fileId.startsWith("client-")) { const idx = parseInt(req.params.fileId.split("-")[1]||"0"); url = clientUrls[idx]; }
  if (!url) return res.status(404).json({ msg: "File not found" });
  res.redirect(url);
});

app.delete("/api/admin/requests/:id", auth, async (req, res) => {
  try {
    const r = await pool.query("DELETE FROM proposal_requests WHERE id=$1 RETURNING *", [req.params.id]);
    if (!r.rows[0]) return res.status(404).json({ msg: "Request not found" });
    res.json({ msg: "Deleted" });
  } catch (e) { console.error("Delete failed:", e.message); res.status(500).json({ msg: "Delete failed - please try again." }); }
});

app.delete("/api/my-requests/:id", auth, async (req, res) => {
  try {
    const r = await pool.query("DELETE FROM proposal_requests WHERE id=$1 AND userid=$2 RETURNING *", [req.params.id, req.user.id]);
    if (!r.rows[0]) return res.status(404).json({ msg: "Request not found" });
    res.json({ msg: "Deleted" });
  } catch (e) { console.error("Delete failed:", e.message); res.status(500).json({ msg: "Delete failed - please try again." }); }
});

app.post("/api/admin/send-proposal-pdf", auth, async (req, res) => {
  const { requestId, pdfFileName, pdfBase64, clientEmail } = req.body;
  const r = await pool.query("SELECT * FROM proposal_requests WHERE id=$1", [requestId]);
  if (!r.rows[0]) return res.status(404).json({ msg: "Request not found" });
  const p = r.rows[0];
  try {
    let cleanBase64 = pdfBase64 || "";
    if (cleanBase64.includes(",")) cleanBase64 = cleanBase64.split(",").pop();
    const attachments = cleanBase64 ? [{ filename: pdfFileName || "Proposal.pdf", content: Buffer.from(cleanBase64, "base64") }] : [];
    const toEmail = clientEmail || p.youremail;
    const t = getTransporter();
    let sent = false;
    let lastErr = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await t.sendMail({ from: `"PitchPuffin" <${process.env.EMAIL_USER}>`, to: toEmail, subject: `Your Proposal PDF - ${p.projecttitle} for ${p.clientname}`, attachments, text: `Hi ${p.yourname},\n\nYour professional proposal for ${p.clientname} - ${p.projecttitle} is ready.\n\nBudget: ${p.budget}\nProject Timeline: ${p.projecttimeline || p.timeline}\n\nPlease find your proposal PDF attached.\n\nThanks,\nPitchPuffin` });
        sent = true;
        break;
      } catch (e) {
        lastErr = e;
        if (attempt < 3) await new Promise(r => setTimeout(r, 3000));
      }
    }
    if (!sent) throw lastErr;
    await pool.query("UPDATE proposal_requests SET status='SENT', updated_at=NOW() WHERE id=$1", [requestId]);
    res.json({ msg: "PDF proposal email sent" });
  } catch (e) { console.error("Send PDF failed:", e.message); res.status(500).json({ msg: "Email failed - " + e.message }); }
});

// Payment is public - no login required
app.post("/api/payment/create-order", async (req, res) => {
  const { plan, currency, firstname: bodyFirstname, email: bodyEmail, phone: bodyPhone } = req.body;
  const pricesINR = { single: 499, pro: 1999, agency: 4999 };
  const pricesUSD = { single: 6, pro: 24, agency: 59 };
  const amount = currency === "USD" ? Math.round((pricesUSD[plan] || 6) * 83) : (pricesINR[plan] || 499);
  const txnid = `PP${Date.now()}`;
  const productinfo = plan === "single" ? "Single Proposal" : plan === "pro" ? "Monthly Pro" : "Agency";
  const firstname = bodyFirstname || "PitchPuffin User";
  const email = bodyEmail || "user@pitchpuffin.com";
  const phone = bodyPhone || "9999999999";
  const key = process.env.PAYU_MERCHANT_KEY || process.env.PAYU_KEY || "";
  const salt = process.env.PAYU_MERCHANT_SALT || process.env.PAYU_SALT || "";
  if (!key || !salt) return res.status(500).json({ msg: "PayU keys missing in .env - Add PAYU_MERCHANT_KEY and PAYU_MERCHANT_SALT" });
  const hashString = `${key}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${salt}`;
  const hash = crypto.createHash("sha512").update(hashString).digest("hex");
  const rawBase = process.env.PAYU_BASE_URL || "https://test.payu.in";
  const payuUrl = rawBase.endsWith("/_payment") ? rawBase : rawBase.replace(/\/$/, "") + "/_payment";
  const frontendUrl = process.env.FRONTEND_URL || "https://pitchpuffin.vercel.app";
  res.json({ txnid, amount, productinfo, firstname, email, phone, key, hash, surl: `${frontendUrl}/payment-success`, furl: `${frontendUrl}/payment-failed`, payuUrl });
});

app.post("/api/payment/verify", auth, async (req, res) => {
  const { txnid, status } = req.body;
  if (status === "success") return res.json({ msg: "Payment successful", txnid });
  return res.status(400).json({ msg: "Payment failed" });
});

app.post("/api/payment/success", async (req, res) => { res.redirect((process.env.FRONTEND_URL || "https://pitchpuffin.vercel.app") + "/payment-success"); });
app.post("/api/payment/failure", async (req, res) => { res.redirect((process.env.FRONTEND_URL || "https://pitchpuffin.vercel.app") + "/payment-failed"); });

app.post("/api/payment/stripe-checkout", auth, async (req, res) => {
  res.json({ msg: "Stripe checkout coming soon - Add STRIPE_SECRET_KEY in .env to enable", currency: "USD" });
});

app.post("/api/forgot-password", async (req, res) => {
  const { email } = req.body;
  const r = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
  if (!r.rows[0]) return res.status(400).json({ msg: "Email not found" });
  const resetToken = jwt.sign({ id: r.rows[0].id }, process.env.JWT_SECRET, { expiresIn: "15m" });
  const frontendUrl = (process.env.FRONTEND_URL || "https://pitchpuffin.vercel.app").replace(/\/$/, "");
  const resetLink = `${frontendUrl}/reset?token=${resetToken}`;
  try {
    const t = getTransporter();
    await t.sendMail({ from: `"PitchPuffin" <${process.env.EMAIL_USER}>`, to: email, subject: "Reset Your PitchPuffin Password", text: `Click here to reset: ${resetLink}` });
    res.json({ msg: "Reset email sent" });
  } catch (e) {
    console.error("Forgot password email failed:", e.message);
    res.status(500).json({ msg: "Email failed - " + e.message });
  }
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

app.get("/api/admin/revisions", auth, async (req, res) => {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS revisions (id SERIAL PRIMARY KEY, request_id INTEGER, projecttitle TEXT, clientname TEXT, yourname TEXT, youremail TEXT, message TEXT, status TEXT DEFAULT 'RECEIVED', date TIMESTAMP DEFAULT NOW())`);
    const r = await pool.query("SELECT * FROM revisions ORDER BY date DESC");
    res.json(r.rows);
  } catch { res.json([]); }
});
app.patch("/api/admin/revisions/:id", auth, async (req, res) => {
  try { await pool.query("UPDATE revisions SET status=$1 WHERE id=$2", [req.body.status || "DONE", req.params.id]); res.json({ msg: "Updated" }); } catch { res.json({ msg: "Updated" }); }
});
app.post("/api/revision", auth, async (req, res) => {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS revisions (id SERIAL PRIMARY KEY, request_id INTEGER, projecttitle TEXT, clientname TEXT, yourname TEXT, youremail TEXT, message TEXT, status TEXT DEFAULT 'RECEIVED', date TIMESTAMP DEFAULT NOW())`);
    const { requestId, message } = req.body;
    const pr = await pool.query("SELECT * FROM proposal_requests WHERE id=$1", [requestId]);
    const p = pr.rows[0] || {};
    await pool.query("INSERT INTO revisions (request_id, projecttitle, clientname, yourname, youremail, message, status) VALUES ($1,$2,$3,$4,$5,$6,'RECEIVED')", [requestId, p.projecttitle||"", p.clientname||"", p.yourname||"", p.youremail||"", message||""]);
    await pool.query("UPDATE proposal_requests SET status='REVISION', updated_at=NOW() WHERE id=$1", [requestId]);
    res.json({ msg: "Revision saved" });
  } catch (e) { res.status(500).json({ msg: "Revision failed" }); }
});
app.get("/api/my-revisions", auth, async (req, res) => {
  try { const r = await pool.query("SELECT * FROM revisions WHERE request_id IN (SELECT id FROM proposal_requests WHERE userid=$1) ORDER BY date DESC", [req.user.id]); res.json(r.rows); } catch { res.json([]); }
});

app.get("/api/public-reviews", async (req, res) => {
  try {
    const r = await pool.query("SELECT yourname, projecttitle, review_rating, review_comment FROM proposal_requests WHERE review_rating IS NOT NULL AND review_approved = TRUE ORDER BY date DESC LIMIT 9");
    res.json(r.rows);
  } catch { res.json([]); }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));