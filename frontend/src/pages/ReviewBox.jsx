import { useState } from "react";

export default function ReviewBox({ requestId, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const submit = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ requestId, rating, comment }),
    });
    if (res.ok) { setDone(true); onSubmitted && onSubmitted(); alert("Thank you for your review!"); }
    else alert("Review failed - Try again");
  };
  if (done) return <p style={{ color: "#166534" }}>Review Submitted - Thank you!</p>;
  return (
    <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: "10px", padding: "12px", marginTop: "10px" }}>
      <b>Give Review</b>
      <div style={{ display: "flex", gap: "6px", margin: "8px 0" }}>
        {[1,2,3,4,5].map((s) => (
          <button key={s} type="button" onClick={() => setRating(s)} style={{ fontSize: "24px", background: "none", border: "none", cursor: "pointer" }}>{s <= rating ? "★" : "☆"}</button>
        ))}
        <span>{rating} / 5</span>
      </div>
      <textarea placeholder="How was your proposal? What did you like? What can be improved?" value={comment} onChange={(e) => setComment(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "8px", border: "1px solid #ddd" }} rows={2} />
      <button onClick={submit} className="btn-primary nav-btn" style={{ marginTop: "8px" }}>Submit Review</button>
    </div>
  );
}
