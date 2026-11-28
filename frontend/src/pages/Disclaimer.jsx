import { useNavigate } from "react-router-dom";
import "../App.css";
import penguin from "../assets/penguin.png";

export default function Disclaimer() {
  const navigate = useNavigate();
  return (
    <div>
      <div className="navbar"><div className="logo" onClick={() => navigate("/")} style={{ cursor: "pointer" }}><img src={penguin} alt="PitchPuffin" className="logo-img" /> PitchPuffin</div><button className="btn-outline nav-btn" onClick={() => navigate("/")}>Back to Home</button></div>
      <div style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px", lineHeight: "1.8" }}>
        <h1>Disclaimer</h1><p style={{ color: "#777" }}>Last updated: November 27, 2026</p>
        <h3>1. General Information</h3><p>PitchPuffin provides tools to create proposals. The content is for general information and business use only.</p>
        <h3>2. No Guarantee of Results</h3><p>Win rates, examples, and templates shown on this site are for illustration. We do not guarantee that you will win clients or earn any specific amount.</p>
        <h3>3. Your Responsibility</h3><p>You are responsible for checking the proposal content, pricing, timeline, and terms before sending it to your client.</p>
        <h3>4. External Links</h3><p>Our site may contain links to other sites. We are not responsible for their content or privacy practices.</p>
        <h3>5. Changes</h3><p>We may update this Disclaimer at any time. Continued use of PitchPuffin means you accept the updated version.</p>
        <button className="btn-primary" onClick={() => navigate("/")}>Back to Home</button>
      </div>
    </div>
  );
}

