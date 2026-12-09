import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../App.css";
import penguin from "../assets/penguin.png";

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async () => {
    setError("");
    const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/signup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("userName", data.user.name);
      localStorage.setItem("userEmail", data.user.email);
      navigate("/dashboard");
    } else setError(data.msg);
  };

  return (
    <div>
      <div className="navbar"><div className="logo"><img src={penguin} alt="PitchPuffin" className="logo-img" /> PitchPuffin</div><button className="btn-outline" onClick={() => navigate("/")}>Back to Home</button></div>
      <div style={{ maxWidth: "420px", margin: "60px auto", background: "#fff", padding: "28px", borderRadius: "20px", border: "1px solid #F0E6DD", textAlign: "center" }}>
        <img src={penguin} alt="Puffin" style={{ width: "72px", height: "72px" }} />
        <h2>Create Your Account</h2><p style={{ color: "#777" }}>Start creating proposals in 10 minutes</p>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="input" />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="input" />
        <div style={{ position: "relative" }}>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPass ? "text" : "password"} placeholder="Password" className="input" style={{ paddingRight: "52px" }} />
          <span onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: "12px", top: "20px", cursor: "pointer", fontSize: "13px", fontWeight: "700", color: "#FF6B4A" }}>{showPass ? "Hide" : "Show"}</span>
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button onClick={handleSignup} className="btn-primary" style={{ width: "100%", padding: "14px" }}>Create Account</button>
        <p>Already have an account? <Link to="/login" style={{ color: "#FF6B4A", fontWeight: "700" }}>Login</Link></p>
      </div>
    </div>
  );
}
