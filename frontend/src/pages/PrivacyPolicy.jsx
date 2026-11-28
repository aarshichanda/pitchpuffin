import { useNavigate } from "react-router-dom";
import "../App.css";
import penguin from "../assets/penguin.png";

export default function PrivacyPolicy() {
  const navigate = useNavigate();
  return (
    <div>
      <div className="navbar"><div className="logo" onClick={() => navigate("/")} style={{ cursor: "pointer" }}><img src={penguin} alt="PitchPuffin" className="logo-img" /> PitchPuffin</div><button className="btn-outline nav-btn" onClick={() => navigate("/")}>Back to Home</button></div>
      <div style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px", lineHeight: "1.8" }}>
        <h1>Privacy Policy</h1><p style={{ color: "#777" }}>Last updated: November 27, 2026</p>
        <h3>1. What We Collect</h3><p>We collect your name, email address, and the proposal details you enter (client name, budget, timeline) to provide the PitchPuffin service.</p>
        <h3>2. How We Use It</h3><p>Your data is used only to show you your own proposals, manage your account, and improve the service. We do not sell your personal data.</p>
        <h3>3. Your Proposals</h3><p>Your proposals are private to your account. We do not share them with other users.</p>
        <h3>4. Cookies & Storage</h3><p>We use local storage and secure tokens to keep you logged in.</p>
        <h3>5. Contact</h3><p>For any privacy question, contact us at support@pitchpuffin.com</p>
        <button className="btn-primary" onClick={() => navigate("/")}>Back to Home</button>
      </div>
    </div>
  );
}

