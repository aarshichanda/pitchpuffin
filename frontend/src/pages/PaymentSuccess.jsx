import { useNavigate } from "react-router-dom";

export default function PaymentSuccess() {
  const navigate = useNavigate();
  return (
    <div style={{ maxWidth: "600px", margin: "60px auto", padding: "0 20px", textAlign: "center" }}>
      <div style={{ fontSize: "60px" }}>Success</div>
      <h1>Payment Successful</h1>
      <p style={{ color: "#666", lineHeight: "1.6" }}>Thank you! Your payment is received.<br />You can now request your proposal. We will email your PDF proposal soon.</p>
      <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "20px", flexWrap: "wrap" }}>
        <button className="btn-primary" style={{ padding: "12px 22px" }} onClick={() => navigate("/request")}>Request Proposal</button>
        <button className="btn-outline" style={{ padding: "12px 22px" }} onClick={() => navigate("/dashboard")}>Go to Dashboard</button>
      </div>
    </div>
  );
}
