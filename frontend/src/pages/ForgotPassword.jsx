import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../App.css";
import penguin from "../assets/penguin.png";

const API = import.meta.env.VITE_API_URL || "https://pitchpuffin-1.onrender.com";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!email) { setMsg("Please enter your email"); return; }
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch(`${API}/api/forgot-password`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSent(true);
        setMsg("Reset link sent! Please check your email inbox and spam folder.");
      } else {
        setMsg(data.msg || "Failed to send reset link");
      }
    } catch {
      setMsg("Cannot reach the server. Please try again in 30 seconds.");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="navbar"><div className="logo"><img src={penguin} alt="PitchPuffin" className="logo-img" /> PitchPuffin</div><button className="btn-outline" onClick={() => navigate("/")}>Back to Home</button></div>
      <div style={{ maxWidth: "420px", margin: "60px auto", background: "#fff", padding: "28px", borderRadius: "20px", border: "1px solid #F0E6DD", textAlign: "center" }}>
        <img src={penguin} alt="Puffin" style={{ width: "72px", height: "72px" }} />
        <h2>Forgot Password?</h2>
        <p style={{ color: "#777" }}>Enter your email and we will send you a reset link</p>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" className="input" type="email" />
        {msg && <p style={{ color: sent ? "green" : "red" }}>{msg}</p>}
        <button onClick={handleSend} className="btn-primary" disabled={loading} style={{ width: "100%", padding: "14px" }}>{loading ? "Sending..." : "Send Reset Link"}</button>
        {sent && <p style={{ color: "green", fontWeight: "700" }}>Check your inbox to reset your password.</p>}
        <p><Link to="/login" style={{ color: "#FF6B4A", fontWeight: "700" }}>Back to Login</Link></p>
      </div>
    </div>
  );
}