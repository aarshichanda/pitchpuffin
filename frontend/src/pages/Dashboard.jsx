import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import penguin from "../assets/penguin.png";
import ReviewBox from "./ReviewBox";

export default function Dashboard() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [revisions, setRevisions] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [side, setSide] = useState("DASHBOARD");
  const [revText, setRevText] = useState({});
  const [revFor, setRevFor] = useState(null);
  const [openId, setOpenId] = useState(null);
  const userName = localStorage.getItem("userName") || "User";
  const userEmail = localStorage.getItem("userEmail") || "";
  const api = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = () => localStorage.getItem("token");

  const load = async () => {
    try {
      const res = await fetch(`${api}/api/my-requests`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (Array.isArray(data)) setRequests(data);
    } catch { setRequests([]); }
    try {
      const res2 = await fetch(`${api}/api/my-revisions`, { headers: { Authorization: `Bearer ${token()}` } });
      const d2 = await res2.json();
      if (Array.isArray(d2)) setRevisions(d2);
    } catch { setRevisions([]); }
    setLoaded(true);
  };
  useEffect(() => { if (!token()) { navigate("/login"); return; } load(); }, []);

  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("userName"); localStorage.removeItem("userEmail"); localStorage.removeItem("userId"); navigate("/"); };
  const deleteRequest = async (id, title) => {
    if (!window.confirm(`Delete "${title || "this request"}"? This cannot be undone.`)) return;
    const res = await fetch(`${api}/api/my-requests/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token()}` } });
    if (!res.ok) return alert("Delete failed - please try again.");
    setOpenId(null);
    await load();
  };
  const sendRevision = async (requestId) => {
    const msg = (revText[requestId] || "").trim();
    if (!msg) return alert("Please write what needs to be changed.");
    const res = await fetch(`${api}/api/revision`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` }, body: JSON.stringify({ requestId, message: msg }) });
    if (!res.ok) return alert("Revision failed - backend route /api/revision is missing.");
    alert("Revision sent to Admin.");
    setRevText((p) => ({ ...p, [requestId]: "" })); setRevFor(null); await load();
  };

  const pending = requests.filter((r) => r.status === "PENDING").length;
  const inProg = requests.filter((r) => r.status === "IN_PROGRESS" || r.status === "IN PROGRESS").length;
  const sent = requests.filter((r) => r.status === "SENT").length;
  const delivered = requests.filter((r) => r.status === "DELIVERED").length;
  const revCount = revisions.filter((x) => x.status === "RECEIVED").length;
  const fmtDate = (d) => { if (!d) return "-"; const raw = String(d); const hasTz = raw.endsWith("Z") || raw.includes("+"); const normalized = hasTz ? raw : raw.replace(" ", "T") + "Z"; return new Date(normalized).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); };
  const statusLabel = (s) => s === "IN_PROGRESS" || s === "IN PROGRESS" ? "In Progress" : s === "SENT" ? "PDF Sent" : s.charAt(0) + s.slice(1).toLowerCase();
  const statusClass = (s) => s === "PENDING" ? "pp-d-badge-pending" : s === "IN_PROGRESS" || s === "IN PROGRESS" ? "pp-d-badge-progress" : s === "SENT" ? "pp-d-badge-sent" : s === "DELIVERED" ? "pp-d-badge-delivered" : "pp-d-badge-pending";

  let list = requests;
  if (side === "MY") list = requests;
  if (side === "DELIVERED") list = requests.filter((r) => r.status === "DELIVERED");
  list = [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

  const sideBtn = (key, label, count, icon) => (
    <button key={key} type="button" className={`pp-d-side-item ${side === key ? "active" : ""}`} onClick={() => setSide(key)}>
      <span className="pp-d-side-icon">{icon}</span><span className="pp-d-side-label">{label}</span>{count !== null && count > 0 && <span className="pp-d-side-count">{count}</span>}
    </button>
  );

  const renderTable = (rows, showAllLink) => (
    <section className="pp-d-card">
      <div className="pp-d-card-head"><h2>📁 {side === "DELIVERED" ? "Delivered" : "My Latest Requests"}</h2>{showAllLink && <button type="button" onClick={() => setSide("MY")}>View All Requests →</button>}</div>
      {!loaded ? <p className="pp-d-empty">Loading...</p> : rows.length === 0 ? <p className="pp-d-empty">No requests yet. Select Request a New Proposal to send your first request.</p> : (
        <table className="pp-d-table"><thead><tr><th>Project Title</th><th>Budget</th><th>Timeline</th><th>Last Update</th><th>Status</th><th></th></tr></thead>
        <tbody>{rows.map((r) => (
          <>
            <tr key={r.id}><td><b>{r.projecttitle}</b><p>👤 {r.clientname}</p></td><td>{r.budget ? `₹${r.budget}` : "-"}</td><td>{r.projecttimeline || r.timeline || "-"}</td><td>{fmtDate(r.date)}</td><td><span className={`pp-d-badge ${statusClass(r.status)}`}>{statusLabel(r.status)}</span></td><td><button type="button" className="pp-d-dots" onClick={() => setOpenId(openId === r.id ? null : r.id)}>⋮</button></td></tr>
            {openId === r.id && (<tr><td colSpan="6"><div className="pp-d-detail">
              <p><b>Details:</b> {r.projectdetails}</p>
              <p>Size: {r.proposalsize || "-"} | Theme: {r.theme || "-"} | Tone: {r.tone || "-"}</p>
              {r.status === "SENT" || r.status === "DELIVERED" ? <p className="pp-d-note">The PDF has been sent by Admin - please check your email. To request changes, send a revision below.</p> : null}
              {revFor === r.id ? (<div className="pp-d-revbox"><textarea rows={3} value={revText[r.id] || ""} onChange={(e) => setRevText((p) => ({ ...p, [r.id]: e.target.value }))} placeholder="What needs to be changed? For example: price change, add a slide, colour change..." /><button type="button" onClick={() => sendRevision(r.id)}>Send Revision →</button><button type="button" onClick={() => setRevFor(null)}>Cancel</button></div>) : (<button type="button" className="pp-d-revbtn" onClick={() => setRevFor(r.id)}>Request a Revision</button>)}
              <button type="button" className="pp-d-delbtn" onClick={() => deleteRequest(r.id, r.projecttitle)}>Delete Request</button>
              <ReviewBox requestId={r.id} />
            </div></td></tr>)}
          </>
        ))}</tbody></table>
      )}
    </section>
  );

  return (
    <div className="pp-dash2">
      <aside className="pp-d-sidebar">
        <div className="pp-d-logo" onClick={() => navigate("/")}><img src={penguin} alt="PitchPuffin" /><div><b>pitch<span>puffin</span></b><em>Client Dashboard</em></div></div>
        <nav className="pp-d-side-nav">
          {sideBtn("DASHBOARD", "Dashboard", null, "⌂")}
          {sideBtn("MY", "My Requests", requests.length, "▤")}
          {sideBtn("REVISIONS", "Revisions", revCount, "↻")}
          {sideBtn("DELIVERED", "Delivered", delivered, "✓")}
          {sideBtn("PLANS", "Plans & Pricing", null, "🏷")}
          {sideBtn("SETTINGS", "Account Settings", null, "⚙")}
        </nav>
        <div className="pp-d-promo"><span>👑</span><b>Need a Custom Proposal?</b><p>Get a professional, client-ready proposal tailored to your project.</p><button type="button" onClick={() => navigate("/request")}>New Request →</button></div>
      </aside>

      <div className="pp-d-main">
        <header className="pp-d-top"><span className="pp-d-welcome">Welcome, {userName}</span><button type="button" className="pp-d-home" onClick={() => navigate("/")}>Home</button><button type="button" className="pp-d-new" onClick={() => navigate("/request")}>New Request +</button><div className="pp-d-user"><span className="pp-d-avatar">A</span></div></header>

        <main className="pp-d-wrap">
          {side === "DASHBOARD" && (
            <>
              <div className="pp-d-hero">
                <div><p className="pp-d-eyebrow">YOUR DASHBOARD</p><h1>Welcome, {userName}</h1><p className="pp-d-sub">{userEmail} — Here are your proposal requests.</p></div>
                <img src={penguin} alt="PitchPuffin" />
              </div>
              <div className="pp-d-stats">
                <div><span>▤</span><div><b>{requests.length}</b><p>Total Requests</p></div></div>
                <div className="pp-d-stat-pink"><span>◷</span><div><b>{pending}</b><p>Pending</p></div></div>
                <div className="pp-d-stat-blue"><span>↻</span><div><b>{inProg}</b><p>In Progress</p></div></div>
                <div className="pp-d-stat-purple"><span>➤</span><div><b>{sent}</b><p>PDF Sent</p></div></div>
                <div className="pp-d-stat-green"><span>✓</span><div><b>{delivered}</b><p>Delivered</p></div></div>
              </div>
              <div className="pp-d-actions">
                <button type="button" className="pp-d-cta" onClick={() => navigate("/request")}>+ Request a New Proposal</button>
                <button type="button" className="pp-d-cta2" onClick={() => setSide("PLANS")}>🏷 View Plans & Pricing →</button>
              </div>
              <div className="pp-d-grid">
                <div>{renderTable(list.slice(0, 4), true)}</div>
                <div className="pp-d-right">
                  <section className="pp-d-card"><h2>⚡ Quick Actions</h2>
                    <button type="button" className="pp-d-qa pp-d-qa-pink" onClick={() => navigate("/request")}>📄 New Proposal Request <span>→</span></button>
                    <button type="button" className="pp-d-qa" onClick={() => setSide("MY")}>☰ View My Requests <span>→</span></button>
                    <button type="button" className="pp-d-qa" onClick={() => setSide("REVISIONS")}>↻ Request a Revision <span>→</span></button>
                    <button type="button" className="pp-d-qa" onClick={() => setSide("PLANS")}>🏷 View Plans & Pricing <span>→</span></button>
                  </section>
                  <section className="pp-d-card"><h2>Need Help?</h2><p className="pp-d-help-text">Have a question about your request, revision or delivery? We are here to help.</p><button type="button" className="pp-d-support" onClick={() => navigate("/")}>💬 Contact Support</button></section>
                </div>
              </div>
            </>
          )}

          {side === "MY" && (<><div className="pp-d-page-head"><h1>My Requests</h1><p>All your requests. Open any request to send a revision.</p></div>{renderTable(list, false)}</>)}
          {side === "REVISIONS" && (<><div className="pp-d-page-head"><h1>Revisions</h1><p>Revisions you sent and their status.</p></div>
            <section className="pp-d-card">{revisions.length === 0 ? <p className="pp-d-empty">No revisions sent yet. Open a request and select Request a Revision to send one.</p> : revisions.map((rev) => (<div key={rev.id} className="pp-d-rev-row"><div><b>{rev.projecttitle} — for {rev.clientname}</b><p>{rev.message}</p><em>{rev.status} — {fmtDate(rev.date)}</em></div><span className={`pp-d-badge ${rev.status === "RECEIVED" ? "pp-d-badge-sent" : "pp-d-badge-delivered"}`}>{rev.status}</span></div>))}</section>
            {renderTable(list.slice(0, 10), false)}</>)}
          {side === "DELIVERED" && (<><div className="pp-d-page-head"><h1>Delivered</h1><p>Projects that have been delivered.</p></div>{renderTable(list, false)}</>)}
          {side === "PLANS" && (<><div className="pp-d-page-head"><h1>Plans & Pricing</h1><p>Choose your plan.</p></div>
            <div className="pp-d-plans"><div><b>Single Proposal</b><p>₹499 / $6</p><span>1 proposal</span><button type="button" onClick={() => navigate("/payment")}>Choose →</button></div><div className="pp-d-plan-hot"><b>Monthly Pro</b><p>₹1,999 / $24</p><span>10 proposals</span><button type="button" onClick={() => navigate("/payment")}>Choose →</button></div><div><b>Agency</b><p>₹4,999 / $59</p><span>Unlimited</span><button type="button" onClick={() => navigate("/payment")}>Choose →</button></div></div></>)}
          {side === "SETTINGS" && (<><div className="pp-d-page-head"><h1>Account Settings</h1></div>
            <section className="pp-d-card"><p><b>Name:</b> {userName}</p><p><b>Email:</b> {userEmail}</p><button type="button" className="pp-d-logout" onClick={logout}>Logout</button></section></>)}
        </main>
      </div>
    </div>
  );
}
