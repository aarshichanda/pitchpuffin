import { useNavigate } from "react-router-dom";

export default function PaymentFailed() {
  const navigate = useNavigate();
  return (
    <div style={{ maxWidth: "600px", margin: "60px auto", padding: "0 20px", textAlign: "center" }}>
      <h1>Payment Failed</h1>
      <p style={{ color: "#666" }}>Your payment could not be completed. Please try again.</p>
      <button className="btn-primary" style={{ padding: "12px 22px", marginTop: "16px" }} onClick={() => navigate("/")}>Back to Home</button>
    </div>
  );
}
