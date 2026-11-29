import { Fragment, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Admin.css";
import penguin from "../assets/penguin.png";

export default function Admin() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [allRevisions, setAllRevisions] = useState([]);
  const [filesMap, setFilesMap] = useState({});
  const [pdfMap, setPdfMap] = useState({});
  const [fileKeyMap, setFileKeyMap] = useState({});
  const [sendingId, setSendingId] = useState(null);
  const [side, setSide] = useState("DASHBOARD");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [openId, setOpenId] = useState(null);
  const api = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = () => localStorage.getItem("token");

  const load = async () => {
    try {
      const res = await fetch(`${api}/api/admin/requests`, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.status === 401) { navigate("/login"); return; }
      const data = await res.json();
      if (Array.isArray(data)) setRequests(data);
    } catch { setRequests([]); }
    try {
      const res2 = await fetch(`${api}/api/admin/revisions`, { headers: { Authorization: `Bearer ${token()}` } });
      const data2 = await res2.json();
      if (Array.isArray(data2)) setAllRevisions(data2);
    } catch { setAllRevisions([]); }
  };
  useEffect(() => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    load();
  }, []);

  const loadFiles = async (requestId) => {
    if (filesMap[requestId]) return;
    try {
      const res = await fetch(`${api}/api/admin/files/${requestId}`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (Array.isArray(data)) setFilesMap((p) => ({ ...p, [requestId]: data }));
    } catch { setFilesMap((p) => ({ ...p, [requestId]: [] })); }
  };
  const downloadFile = async (fileId, filename, fileUrl) => {
    if (fileUrl) { window.open(fileUrl, "_blank"); return; }
    try {
      const res = await fetch(`${api}/api/admin/files/download/${fileId}`, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.status === 401) { navigate("/login"); return; }
      if (!res.ok) return alert("Download failed - please login again");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || "file";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch { alert("Download failed - server is not responding"); }
  };
  const updateStatus = async (id, status) => {
    const res = await fetch(`${api}/api/admin/requests/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` }, body: JSON.stringify({ status }) });
    if (!res.ok) return alert("Status update failed");
    await load();
  };
  const markDelivered = async (id) => { if (!window.confirm("Move to Delivered?")) return; await updateStatus(id, "DELIVERED"); };
  const deleteRequest = async (id, title) => {
    if (!window.confirm(`Delete "${title || "this request"}"? This cannot be undone.`)) return;
    const res = await fetch(`${api}/api/admin/requests/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token()}` } });
    if (!res.ok) return alert("Delete failed - please try again.");
    await load();
  };
  const markRevisionDone = async (revId, requestId) => {
    await fetch(`${api}/api/admin/revisions/${revId}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` }, body: JSON.stringify({ status: "DONE" }) });
    await updateStatus(requestId, "IN_PROGRESS");
    alert("Revision marked done. Now update the PDF and send it again.");
  };
  const fileToBase64 = (file) => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result.split(",")[1]); reader.onerror = reject; reader.readAsDataURL(file); });
  const sendPDF = async (req) => {
    const file = pdfMap[req.id];
    if (!file) return alert("Please attach a PDF first - choose a PDF file, then Send.");
    if (!window.confirm(`Send PDF (${file.name}) to ${req.youremail}?`)) return;
    setSendingId(req.id);
    try {
      const pdfBase64 = await fileToBase64(file);
      const res = await fetch(`${api}/api/admin/send-proposal-pdf`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` }, body: JSON.stringify({ requestId: req.id, pdfFileName: file.name, pdfBase64 }) });
      const data = await res.json();
      if (!res.ok) return alert("Failed: " + (data.msg || "Email failed"));
      alert("Email sent with PDF to " + req.youremail);
      setPdfMap((p) => { const n = { ...p }; delete n[req.id]; return n; });
      setFileKeyMap((p) => ({ ...p, [req.id]: Date.now() }));
      await load();
    } catch { alert("Server is not responding."); } finally { setSendingId(null); }
  };

  const getPriority = (r) => {
    const d = new Date(r.proposalneededby || r.date);
    const diff = Math.ceil((d - new Date()) / 86400000);
    if (diff <= 2) return "HIGH";
    if (diff <= 4) return "MEDIUM";
    return "LOW";
  };
  const timeAgo = (d) => {
  if (!d) return "-";
  const now = Date.now();
  const raw = String(d);
  const hasTz = raw.endsWith("Z") || raw.includes("+");
  let diff;
  if (hasTz) {
    diff = now - new Date(raw).getTime();
  } else {
    const asUtc = new Date(raw.replace(" ", "T") + "Z").getTime();
    const asIst = new Date(raw.replace(" ", "T") + "+05:30").getTime();
    const diffUtc = now - asUtc;
    const diffIst = now - asIst;
    const candidates = [diffUtc, diffIst].filter((v) => v >= 0 && v < 1000 * 60 * 60 * 24 * 365);
    diff = candidates.length ? Math.min(...candidates) : diffUtc;
  }
  if (diff < 0) return "Just now";
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return mins + " min ago";
  const h = Math.floor(diff / 3600000);
  if (h < 24) return h + " hours ago";
  return Math.floor(h / 24) + " days ago";
};
  const fmtDate = (d) => { if (!d) return "-"; const raw = String(d); const hasTz = raw.endsWith("Z") || raw.includes("+"); const parsed = hasTz ? new Date(raw) : new Date(raw.replace(" ", "T") + "+05:30"); return parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); };

  const pendingList = requests.filter((r) => r.status === "PENDING");
  const progressList = requests.filter((r) => r.status === "IN_PROGRESS" || r.status === "IN PROGRESS");
  const sentList = requests.filter((r) => r.status === "SENT");
  const deliveredList = requests.filter((r) => r.status === "DELIVERED");
  const revisionList = allRevisions.filter((x) => x.status === "RECEIVED");
  const needsAttention = [...pendingList, ...requests.filter((r) => r.status === "REVISION")].slice(0, 3);

  let tableList = requests;
  if (side === "NEEDS") tableList = [...pendingList, ...requests.filter((r) => r.status === "REVISION")];
  if (side === "PROGRESS") tableList = progressList;
  if (side === "REVISIONS") tableList = requests.filter((r) => r.status === "REVISION");
  if (side === "SENT") tableList = sentList;
  if (side === "DELIVERED") tableList = deliveredList;
  if (side === "ALL") tableList = requests;
  tableList = tableList.filter((r) => {
    const q = search.toLowerCase();
    const matchQ = !q || (r.projecttitle || "").toLowerCase().includes(q) || (r.clientname || "").toLowerCase().includes(q) || (r.youremail || "").toLowerCase().includes(q);
    const matchS = statusFilter === "ALL" || r.status === statusFilter || (statusFilter === "IN_PROGRESS" && r.status === "IN PROGRESS");
    const matchP = priorityFilter === "ALL" || getPriority(r) === priorityFilter;
    return matchQ && matchS && matchP;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const sideItem = (key, label, count, icon) => (
    <button key={key} type="button" className={`pp-side-item ${side === key ? "active" : ""}`} onClick={() => setSide(key)}>
      <span className="pp-side-icon">{icon}</span><span className="pp-side-label">{label}</span>{count !== null && <span className="pp-side-count">{count}</span>}
    </button>
  );

  return (
    <div className="pp-admin2">
      <aside className="pp-sidebar">
        <div className="pp-side-logo" onClick={() => navigate("/")}><img src={penguin} alt="PitchPuffin" /><div><b>pitch<span>puffin</span></b><em>Admin</em></div></div>
        <nav className="pp-side-nav">
          {sideItem("DASHBOARD", "Dashboard", null, "⌂")}
          {sideItem("ALL", "All Projects", requests.length, "▤")}
          {sideItem("NEEDS", "Needs Attention", pendingList.length + requests.filter((r) => r.status === "REVISION").length, "!")}
          {sideItem("PROGRESS", "In Progress", progressList.length, "↻")}
          {sideItem("REVISIONS", "Revisions", revisionList.length, "💬")}
          {sideItem("SENT", "Sent", sentList.length, "➤")}
          {sideItem("DELIVERED", "Delivered", deliveredList.length, "✓")}
        </nav>
        <div className="pp-side-workspace"><b>👑 Admin Workspace</b><p>Manage requests, proposals and client revisions efficiently.</p></div>
      </aside>

      <div className="pp-admin2-main">
        <header className="pp-admin2-top">
          <div className="pp-admin2-search"><span>🔍</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search project, client or email..." /></div>
          <button type="button" className="pp-open" onClick={() => navigate("/")}>Home →</button>
          <div className="pp-admin2-user"><span className="pp-avatar">A</span><b>Admin</b></div>
        </header>

        <main className="pp-admin2-wrap">
          {side !== "DASHBOARD" && (
            <div className="pp-admin2-head"><div><h1>{side === "ALL" ? "All Projects" : side === "NEEDS" ? "Needs Attention" : side === "PROGRESS" ? "In Progress" : side === "REVISIONS" ? "Revisions" : side === "SENT" ? "Sent" : "Delivered"}</h1><p>{side === "ALL" ? "All projects - open any project to work on it." : side === "NEEDS" ? "Check these first - they are pending." : side === "PROGRESS" ? "Work is in progress on these." : side === "REVISIONS" ? "The client requested changes." : side === "SENT" ? "These have been sent." : "These have been delivered - Sent File."}</p></div><button type="button" className="pp-open" onClick={() => setSide("DASHBOARD")}>← Back to Dashboard</button></div>
          )}
          {side === "DASHBOARD" && (
          <>
          <div className="pp-admin2-head"><div><h1>Dashboard Overview</h1><p>Track requests, manage ongoing projects and stay on top of revisions.</p></div><div className="pp-today">📅 Today, {new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</div></div>

          <div className="pp-stats2">
            <div><span className="pp-stat-ico">▤</span><div><b>{requests.length}</b><p>Total Projects</p></div></div>
            <div className="pp-stat-red"><span className="pp-stat-ico">!</span><div><b>{pendingList.length}</b><p>Needs Attention</p></div></div>
            <div className="pp-stat-blue"><span className="pp-stat-ico">↻</span><div><b>{progressList.length}</b><p>In Progress</p></div></div>
            <div><span className="pp-stat-ico">➤</span><div><b>{sentList.length}</b><p>Sent</p></div></div>
            <div><span className="pp-stat-ico">💬</span><div><b>{revisionList.length}</b><p>Revisions</p></div></div>
            <div className="pp-stat-green"><span className="pp-stat-ico">✓</span><div><b>{deliveredList.length}</b><p>Delivered</p></div></div>
          </div>

          {side === "DASHBOARD" && (
          <div className="pp-two-col">
            <section className="pp-card2">
              <div className="pp-card2-head"><h2>❗ Needs Attention</h2><button type="button" onClick={() => setSide("NEEDS")}>View All →</button></div>
              {needsAttention.length === 0 ? <p className="pp-empty2">No pending requests. All clear.</p> : needsAttention.map((r) => (
                <div key={r.id} className="pp-need-row"><div><b>{r.projecttitle}</b><p>👤 {r.clientname}</p></div><span className={`pp-badge pp-badge-${r.status}`}>{r.status === "PENDING" ? "Pending" : "Revision"}</span><span className="pp-time">{timeAgo(r.updated_at || r.date)}</span><button type="button" onClick={() => setOpenId(openId === r.id ? null : r.id)}>Open →</button></div>
              ))}
            </section>
            <section className="pp-card2">
              <div className="pp-card2-head"><h2>📊 Project Flow</h2><span className="pp-count-pill">{requests.length} total</span></div>
              <div className="pp-flow">
                <div><span>📄</span><b>Request Received</b><p>{requests.length}</p></div><i>→</i>
                <div><span>⚙</span><b>In Progress</b><p>{progressList.length}</p></div><i>→</i>
                <div><span>➤</span><b>Sent</b><p>{sentList.length}</p></div><i>→</i>
                <div><span>↻</span><b>Revision</b><p>{revisionList.length}</p></div><i>→</i>
                <div><span>✓</span><b>Delivered</b><p>{deliveredList.length}</p></div>
              </div>
            </section>
          </div>
          )}
          {side === "DASHBOARD" && revisionList.length > 0 && (
            <section className="pp-card2 pp-rev-section">
              <div className="pp-card2-head"><h2>💬 Revisions Received ({revisionList.length})</h2></div>
              {revisionList.map((rev) => (
                <div key={rev.id} className="pp-rev-row"><div><b>{rev.projecttitle} — for {rev.clientname}</b><p>{rev.message}</p><em>From: {rev.yourname} ({rev.youremail}) — {new Date(rev.date).toLocaleString()}</em></div><button type="button" className="pp-btn-dark" onClick={() => markRevisionDone(rev.id, rev.request_id)}>Mark Done</button></div>
              ))}
            </section>
          )}

          </>
          )}
          <section className="pp-card2">
            <div className="pp-card2-head"><h2>{side === "DASHBOARD" ? "▤ All Projects" : side === "ALL" ? "▤ All Projects" : side === "NEEDS" ? "❗ Needs Attention" : side === "PROGRESS" ? "↻ In Progress" : side === "REVISIONS" ? "💬 Revisions" : side === "SENT" ? "➤ Sent" : "✓ Delivered"}</h2><span className="pp-count-pill">{tableList.length} projects</span></div>
            <div className="pp-table-filters">
              <div className="pp-admin2-search sm"><span>🔍</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search project, client or email..." /></div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="ALL">All Statuses</option><option value="PENDING">Pending</option><option value="IN_PROGRESS">In Progress</option><option value="SENT">Sent</option><option value="REVISION">Revision</option><option value="DELIVERED">Delivered</option></select>
              <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}><option value="ALL">All Priorities</option><option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option></select>
            </div>
            <div className="pp-table-wrap">
              <table className="pp-table">
                <thead><tr><th>Project / Client</th><th>Budget</th><th>Deadline</th><th>Status</th><th>Priority</th><th>Updated</th><th>Actions</th></tr></thead>
                <tbody>
                  {tableList.length === 0 ? <tr><td colSpan="7" className="pp-empty2">No projects in this filter.</td></tr> : tableList.map((r) => (
                    <Fragment key={r.id}>
                      <tr key={r.id}>
                        <td><b>{r.projecttitle}</b><p>👤 {r.clientname}</p></td>
                        <td>{r.budget ? `₹${r.budget}` : "-"}</td>
                        <td>{fmtDate(r.proposalneededby)}</td>
                        <td><span className={`pp-badge pp-badge-${r.status}`}>{r.status === "IN_PROGRESS" || r.status === "IN PROGRESS" ? "In Progress" : r.status.charAt(0) + r.status.slice(1).toLowerCase()}</span></td>
                        <td><span className={`pp-badge pp-prio2 pp-prio2-${getPriority(r)}`}>{getPriority(r).charAt(0) + getPriority(r).slice(1).toLowerCase()}</span></td>
                        <td>{timeAgo(r.updated_at || r.date)}</td>
                        <td><button type="button" className="pp-open" onClick={() => { setOpenId(openId === r.id ? null : r.id); if (openId !== r.id) loadFiles(r.id); }}>Open →</button></td>
                      </tr>
                      {openId === r.id && (
                        <tr className="pp-detail-row"><td colSpan="7">
                          <div className="pp-detail">
                            <p><b>Details:</b> {r.projectdetails}</p>
                            <p>From: {r.yourname} ({r.youremail}) | Size: {r.proposalsize || "-"} | Theme: {r.theme || "-"} | Tone: {r.tone || "-"}</p>
                            <div className="pp-detail-docs"><b>Client Docs:</b> <span>Your Business: {r.owndocs || "None"} | Client: {r.clientdocs || "None"}</span>
                              {r.owndocs_urls ? (<div style={{ marginTop: "6px" }}>Your Business Files: {r.owndocs_urls.split(", ").filter(Boolean).map((url, i) => (<a key={i} href={url.trim()} target="_blank" rel="noreferrer" style={{ color: "#2563EB", marginRight: "10px" }}>View File {i + 1}</a>))}</div>) : null}
                              {r.clientdocs_urls ? (<div style={{ marginTop: "4px" }}>Client Files: {r.clientdocs_urls.split(", ").filter(Boolean).map((url, i) => (<a key={i} href={url.trim()} target="_blank" rel="noreferrer" style={{ color: "#2563EB", marginRight: "10px" }}>View File {i + 1}</a>))}</div>) : null}
                              {filesMap[r.id] && (filesMap[r.id].length === 0 && !r.owndocs_urls && !r.clientdocs_urls ? <em>No file bytes saved - old request, only file name was saved. File will come from a new request.</em> : <ul>{filesMap[r.id].map((f) => (<li key={f.id}>{f.filename} {f.url ? (<a href={f.url} target="_blank" rel="noreferrer" style={{ marginLeft: "8px", color: "#2563EB" }}>View</a>) : null} <button type="button" onClick={() => downloadFile(f.id, f.filename, f.url)}>Download</button></li>))}</ul>)}
                            </div>
                            {allRevisions.filter((x) => x.request_id === r.id).map((rev) => (<p key={rev.id} className="pp-detail-rev"><b>Revision:</b> {rev.message} — {rev.status}</p>))}
                            <div className="pp-detail-actions">
                              <select value={r.status === "IN PROGRESS" ? "IN_PROGRESS" : r.status} onChange={(e) => updateStatus(r.id, e.target.value)}><option value="PENDING">Pending</option><option value="IN_PROGRESS">In Progress</option><option value="SENT">Sent</option><option value="REVISION">Revision</option><option value="DELIVERED">Delivered</option></select>
                              <label className="pp-upload">Choose PDF<input type="file" accept=".pdf" key={fileKeyMap[r.id] || "0"} onChange={(e) => { if (e.target.files[0]) setPdfMap((p) => ({ ...p, [r.id]: e.target.files[0] })); }} hidden /></label>
                              <span>{pdfMap[r.id] ? pdfMap[r.id].name : "No PDF chosen"}</span>
                              <button type="button" className="pp-btn-coral" disabled={sendingId === r.id} onClick={() => sendPDF(r)}>{sendingId === r.id ? "Sending..." : "Send PDF"}</button>
                              {r.status !== "DELIVERED" && <button type="button" className="pp-btn-dark" onClick={() => markDelivered(r.id)}>Mark Delivered</button>}
                              <button type="button" className="pp-btn-del" onClick={() => deleteRequest(r.id, r.projecttitle)}>Delete</button>
                            </div>
                          </div>
                        </td></tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="pp-showing">Showing {tableList.length} of {requests.length} projects</p>
          </section>
        </main>
      </div>
    </div>
  );
}
