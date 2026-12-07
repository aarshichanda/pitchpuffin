import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import "../App.css";
import penguin from "../assets/penguin.png";

const API = import.meta.env.VITE_API_URL || "https://pitchpuffin-1.onrender.com";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!token) { setMsg("Invalid or expired reset link"); return; }
    if (!newPassword || newPassword.length < 6) { setMsg("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/reset-password`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, newPassword }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setMsg("Password updated! Redirecting to login...");
        setTimeout(() => navigate("/login"), 1500);
      } else setMsg(data.msg || "Reset failed");
    } catch {
      setMsg("Cannot reach the server. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="navbar"><div className="logo"><img src={penguin} alt="PitchPuffin" className="logo-img" /> PitchPuffin</div><button className="btn-outline" onClick={() => navigate("/")}>Back to Home</button></div>
      <div style={{ maxWidth: "420px", margin: "60px auto", background: "#fff", padding: "28px", borderRadius: "20px", border: "1px solid #F0E6DD", textAlign: "center" }}>
        <img src={penguin} alt="Puffin" style={{ width: "72px", height: "72px" }} />
        <h2>Reset Password</h2>
        <p style={{ color: "#777" }}>Enter your new password</p>
        <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" placeholder="New Password" className="input" />
        {msg && <p style={{ color: msg.includes("updated") ? "green" : "red" }}>{msg}</p>}
        <button onClick={handleReset} className="btn-primary" disabled={loading} style={{ width: "100%", padding: "14px" }}>{loading ? "Updating..." : "Update Password"}</button>
        <p><Link to="/login" style={{ color: "#FF6B4A", fontWeight: "700" }}>Back to Login</Link></p>
      </div>
    </div>
  );
}