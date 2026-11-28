import { useNavigate } from "react-router-dom";
import "../App.css";
import penguin from "../assets/penguin.png";

export default function Terms() {
  const navigate = useNavigate();
  return (
    <div>
      <div className="navbar"><div className="logo" onClick={() => navigate("/")} style={{ cursor: "pointer" }}><img src={penguin} alt="PitchPuffin" className="logo-img" /> PitchPuffin</div><button className="btn-outline nav-btn" onClick={() => navigate("/")}>Back to Home</button></div>
      <div style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px", lineHeight: "1.8" }}>
        <h1>Terms of Service</h1><p style={{ color: "#777" }}>Last updated: November 27, 2026</p>
        <h3>1. Using PitchPuffin</h3><p>By using PitchPuffin, you agree to use it lawfully and not misuse the service.</p>
        <h3>2. Your Account</h3><p>You are responsible for keeping your login details safe. One account is for one user unless you are on an Agency plan.</p>
        <h3>3. Free Plan</h3><p>Free plan allows 3 proposals per month. Limits may change with notice.</p>
        <h3>4. Paid Plans</h3><p>Paid plans are billed monthly. You can cancel anytime. No refund for partial months unless required by law.</p>
        <h3>5. Content</h3><p>You own the proposals you create. PitchPuffin may use anonymised usage data to improve the product.</p>
        <button className="btn-primary" onClick={() => navigate("/")}>Back to Home</button>
      </div>
    </div>
  );
}

