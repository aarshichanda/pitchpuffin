import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../App.css";
import penguin from "../assets/penguin.png";

const API = import.meta.env.VITE_API_URL || "https://pitchpuffin-1.onrender.com";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;
    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json().catch(() => ({}));
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userName", data.user.name);
        localStorage.setItem("userEmail", data.user.email);
        navigate("/dashboard");
      } else setError(data.msg || "Login failed");
    } catch {
      setError("Cannot reach the server. Backend is waking up, please try again in 30 seconds.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email) { alert("Please enter your email first"); return; }
    try {
      const res = await fetch(`${API}/api/forgot-password`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const d = await res.json().catch(() => ({}));
      alert(d.msg || "If this email exists, a reset link has been sent.");
    } catch {
      alert("Cannot reach the server. Please try again in 30 seconds.");
    }
  };

  return (
    <div>
      <div className="navbar"><div className="logo"><img src={penguin} alt="PitchPuffin" className="logo-img" /> PitchPuffin</div><button className="btn-outline" onClick={() => navigate("/")}>Back to Home</button></div>
      <div style={{ maxWidth: "420px", margin: "60px auto", background: "#fff", padding: "28px", borderRadius: "20px", border: "1px solid #F0E6DD", textAlign: "center" }}>
        <img src={penguin} alt="Puffin" style={{ width: "72px", height: "72px" }} />
        <h2>Welcome Back</h2><p style={{ color: "#777" }}>Login to your PitchPuffin account</p>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="input" />
        <div style={{ position: "relative" }}>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPass ? "text" : "password"} placeholder="Password" className="input" style={{ paddingRight: "52px" }} />
          <span onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: "12px", top: "20px", cursor: "pointer", fontSize: "13px", fontWeight: "700", color: "#FF6B4A" }}>{showPass ? "Hide" : "Show"}</span>
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button onClick={handleLogin} className="btn-primary" disabled={loading} style={{ width: "100%", padding: "14px" }}>{loading ? "Logging in... (server may take a few seconds to wake up)" : "Login"}</button>
        <p onClick={handleForgot} style={{ color: "#FF6B4A", cursor: "pointer", fontWeight: "700" }}>Forgot Password?</p>
        <p>New here? <Link to="/signup" style={{ color: "#FF6B4A", fontWeight: "700" }}>Create an account</Link></p>
      </div>
    </div>
  );
}