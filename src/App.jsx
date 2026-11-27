import { useState } from "react";

export default function App() {
  const [currency, setCurrency] = useState("INR");

  const prices = {
    INR: { free: "₹0", pro: "₹199 / Month", agency: "₹499 / Month" },
    USD: { free: "$0", pro: "$9 / Month", agency: "$19 / Month" },
  };

  const current = prices[currency];

  return (
    <div style={{ fontFamily: "Nunito, sans-serif", background: "#FFF8F0", color: "#0F2A44", margin: 0 }}>
      {/* NAVBAR */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 24px", background: "#fff", borderBottom: "1px solid #eee" }}>
        <div style={{ fontSize: "24px", fontWeight: "800" }}>🐧 PitchPuffin</div>
        <div style={{ display: "flex", gap: "20px", fontWeight: "600" }}>
          <span>Features</span>
          <span>Templates</span>
          <span>Pricing</span>
          <span>Examples</span>
        </div>
        <button style={{ background: "#FF6B4A", color: "#fff", border: "none", padding: "10px 18px", borderRadius: "20px", fontWeight: "700", cursor: "pointer" }}>Get Started</button>
      </div>

      {/* HERO */}
      <div style={{ textAlign: "center", padding: "60px 20px" }}>
        <p style={{ background: "#FFE9E2", display: "inline-block", padding: "6px 14px", borderRadius: "20px", color: "#FF6B4A", fontWeight: "700" }}>AI Proposal Generator</p>
        <h1 style={{ fontSize: "48px", lineHeight: "1.1", margin: "20px 0" }}>Win More Clients With<br />Proposals That Close</h1>
        <p style={{ fontSize: "18px", color: "#555", maxWidth: "600px", margin: "0 auto 24px" }}>Turn your idea into a professional proposal in 10 minutes. No design skills needed. AI writes, you edit, client signs.</p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <button style={{ background: "#FF6B4A", color: "#fff", border: "none", padding: "14px 24px", borderRadius: "24px", fontWeight: "700", fontSize: "16px", cursor: "pointer" }}>Create My Proposal</button>
          <button style={{ background: "#fff", border: "1px solid #0F2A44", padding: "14px 24px", borderRadius: "24px", fontWeight: "700", fontSize: "16px", cursor: "pointer" }}>View Templates</button>
        </div>
        <p style={{ marginTop: "14px", color: "#777" }}>No credit card needed - Free for first 3 proposals</p>
      </div>

      {/* STATS */}
      <div style={{ display: "flex", justifyContent: "center", gap: "32px", background: "#0F2A44", color: "#fff", padding: "24px", flexWrap: "wrap" }}>
        <div><b>12,000+</b><br />Proposals Created</div>
        <div><b>68%</b><br />Win Rate</div>
        <div><b>4.9 / 5</b><br />Rating</div>
        <div><b>10 min</b><br />Avg Time</div>
      </div>

      {/* HOW IT WORKS */}
      <div style={{ padding: "50px 20px", textAlign: "center" }}>
        <h2>How It Works</h2>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap", marginTop: "20px" }}>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "16px", width: "220px", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}><h3>1. Tell Your Idea</h3><p>What work, client name, budget, timeline.</p></div>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "16px", width: "220px", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}><h3>2. AI Drafts Proposal</h3><p>Intro, scope, timeline, pricing table ready.</p></div>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "16px", width: "220px", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}><h3>3. Edit & Send</h3><p>Edit, send link, client signs.</p></div>
        </div>
      </div>

      {/* TEMPLATES */}
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h2>Templates</h2>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap", marginTop: "20px" }}>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "16px", width: "220px" }}><h3>Web Design Proposal</h3><p>Win Rate 72%</p></div>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "16px", width: "220px" }}><h3>Marketing Proposal</h3><p>Win Rate 68%</p></div>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "16px", width: "220px" }}><h3>Freelance Proposal</h3><p>Win Rate 70%</p></div>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "16px", width: "220px" }}><h3>Agency Retainer</h3><p>Win Rate 65%</p></div>
        </div>
      </div>

      {/* PRICING */}
      <div style={{ padding: "50px 20px", textAlign: "center" }}>
        <h2>Pricing</h2>
        <div style={{ display: "inline-flex", background: "#fff", borderRadius: "24px", padding: "4px", marginTop: "16px", border: "1px solid #eee" }}>
          <button onClick={() => setCurrency("INR")} style={{ background: currency === "INR" ? "#0F2A44" : "#fff", color: currency === "INR" ? "#fff" : "#0F2A44", border: "none", padding: "8px 20px", borderRadius: "20px", fontWeight: "700", cursor: "pointer" }}>₹ INR - India</button>
          <button onClick={() => setCurrency("USD")} style={{ background: currency === "USD" ? "#0F2A44" : "#fff", color: currency === "USD" ? "#fff" : "#0F2A44", border: "none", padding: "8px 20px", borderRadius: "20px", fontWeight: "700", cursor: "pointer" }}>$ USD - International</button>
        </div>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap", marginTop: "20px" }}>
          <div style={{ background: "#fff", padding: "24px", borderRadius: "16px", width: "220px" }}><h3>Free</h3><p style={{ fontSize: "28px", fontWeight: "800" }}>{current.free}</p><p>3 Proposals / Month<br />2 Templates</p></div>
          <div style={{ background: "#0F2A44", color: "#fff", padding: "24px", borderRadius: "16px", width: "220px" }}><h3>Pro</h3><p style={{ fontSize: "28px", fontWeight: "800" }}>{current.pro}</p><p>Unlimited Proposals<br />All Templates<br />E-Signature + Tracking</p></div>
          <div style={{ background: "#fff", padding: "24px", borderRadius: "16px", width: "220px" }}><h3>Agency</h3><p style={{ fontSize: "28px", fontWeight: "800" }}>{current.agency}</p><p>3 Team Members<br />Your Brand + All Pro Features</p></div>
        </div>
        <p style={{ color: "#777", marginTop: "12px" }}>{currency === "INR" ? "Prices for India in INR. GST included." : "Prices for International users in USD."}</p>
      </div>

      {/* FOOTER */}
      <div style={{ background: "#0F2A44", color: "#fff", textAlign: "center", padding: "20px" }}>
        <p>PitchPuffin by WhiskingMonkey</p>
        <p style={{ color: "#aaa", fontSize: "14px" }}>Build once. Sell repeatedly. Improve. Scale.</p>
      </div>
    </div>
  );
}