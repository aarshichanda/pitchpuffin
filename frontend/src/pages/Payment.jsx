import { useState } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import "./Payment.css";

const PLAN_MAP = { "Single Proposal": "single", "Monthly Pro": "pro", "Agency": "agency", "single": "single", "pro": "pro", "agency": "agency" };
const PLANS = {
  single: { INR: 499, USD: 6, label: "Single Proposal", features: ["1 proposal", "Delivery in 3-5 days", "1 revision", "PDF delivery by email"] },
  pro: { INR: 1999, USD: 24, label: "Monthly Pro", features: ["10 proposals / month", "Priority delivery", "2 revisions per proposal", "PDF delivery by email"] },
  agency: { INR: 4999, USD: 59, label: "Agency", features: ["Unlimited proposals", "Fastest delivery", "Unlimited revisions", "Dedicated support"] },
};

export default function Payment() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const location = useLocation();
  const fromState = location.state?.plan || location.state?.planKey || "";
  const rawPlan = params.get("plan") || fromState || "single";
  const planKey = PLAN_MAP[rawPlan] || "single";
  const currency = params.get("currency") || location.state?.currency || "INR";
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
  const plan = PLANS[planKey];
  const price = plan[currency] || plan.INR;
  const symbol = currency === "USD" ? "$" : "Rs. ";

  const startPay = async () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      alert("Please enter name, email and phone");
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ plan: planKey, currency, name: formData.name, email: formData.email, phone: formData.phone }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.msg || "Payment setup failed"); setLoading(false); return; }
      // Real PayU redirect: build a form and submit it to PayU test URL.
      const form = document.createElement("form");
      form.method = "POST";
      form.action = data.payuUrl || "https://test.payu.in/_payment";
      const fields = { key: data.key, txnid: data.txnid, amount: data.amount, productinfo: data.productinfo, firstname: data.firstname, email: data.email, phone: data.phone, surl: data.surl, furl: data.furl, hash: data.hash, service_provider: "payu_paisa" };
      Object.entries(fields).forEach(([k, v]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = k;
        input.value = String(v ?? "");
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } catch { alert("Server is not responding - check backend"); setLoading(false); }
  };

  return (
    <div className="pp-pay-wrap">
      <p className="pp-pay-eyebrow">CHECKOUT</p>
      <h1>{plan.label}</h1>
      <p className="pp-pay-sub">You selected {plan.label} - {currency}. Change plan below if this is not correct.</p>
      <div className="pp-pay-plans">
        {Object.entries(PLANS).map(([key, p]) => (
          <button key={key} type="button" className={`pp-pay-plan ${key === planKey ? "active" : ""}`} onClick={() => navigate(`/payment?plan=${key}&currency=${currency}`)}>
            <b>{p.label}</b><span>{currency === "USD" ? `$${p.USD}` : `Rs. ${p.INR}`}</span>
          </button>
        ))}
      </div>
      <div className="pp-pay-card">
        <div className="pp-pay-price">{symbol}{price}</div>
        <p className="pp-pay-note">{currency === "USD" ? "USD price shown. Checkout via PayU in INR (approx converted)." : "Pay securely via PayU."}</p>
        <ul className="pp-pay-features">{plan.features.map((f) => (<li key={f}>✓ {f}</li>))}</ul>
        <label className="pp-pay-label">Full name<input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Your name" /></label>
        <label className="pp-pay-label">Email<input value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="you@email.com" /></label>
        <label className="pp-pay-label">Phone<input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="10-digit mobile" /></label>
        <button className="pp-pay-btn" onClick={startPay} disabled={loading}>{loading ? "Opening PayU..." : `Pay ${symbol}${price} - ${plan.label}`}</button>
        <button className="pp-pay-back" onClick={() => navigate("/")}>Back to Home</button>
        <p className="pp-pay-secure">You will be redirected to the secure PayU page.</p>
      </div>
    </div>
  );
}
