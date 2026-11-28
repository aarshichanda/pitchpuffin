import { useState } from "react";
import "./Chatbot.css";
import puffinImg from "../assets/puffin.png"; 

const FAQS = [
  { q: "What is PitchPuffin?", a: "PitchPuffin helps you create and send professional proposal PDFs to your clients. You submit a request, we prepare your proposal, and you get it by email." },
  { q: "How long does it take?", a: "Most proposals are ready within the timeline you select in the request form. You can track the status in your Dashboard." },
  { q: "What is the pricing?", a: "Single Proposal is Rs. 499. Monthly Pro is Rs. 1999. You can pay securely with PayU checkout." },
  { q: "How will I get my proposal?", a: "Admin will upload your proposal PDF and send it to your email. You will also see the status change to SENT in your Dashboard." },
  { q: "Can I request a revision?", a: "Yes. Go to Dashboard, open your request and send a revision message. Admin will check it and update your proposal." },
  { q: "What documents do I need to upload?", a: "Upload your own business documents and your client business documents in the two separate boxes in the Request Proposal form." },
];

function getAnswer(text) {
  const t = text.toLowerCase();
  if (t.includes("price") || t.includes("cost") || t.includes("plan") || t.includes("499") || t.includes("1999")) return FAQS[2].a;
  if (t.includes("time") || t.includes("long") || t.includes("delivery") || t.includes("when")) return FAQS[1].a;
  if (t.includes("proposal") && t.includes("get")) return FAQS[3].a;
  if (t.includes("revision") || t.includes("change") || t.includes("edit")) return FAQS[4].a;
  if (t.includes("document") || t.includes("upload") || t.includes("file")) return FAQS[5].a;
  if (t.includes("hi") || t.includes("hello") || t.includes("hey")) return "Hi! I am PitchPuffin Assistant. Ask me about pricing, delivery time, proposal, revision or documents.";
  if (t.includes("what") && t.includes("pitchpuffin")) return FAQS[0].a;
  return "I can help with pricing, delivery time, proposal delivery, revision and documents. Try asking - What is the pricing?";
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! I am PitchPuffin Assistant. Ask me about pricing, delivery time, proposal or revision." },
  ]);

  const send = (text) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setMessages((prev) => [...prev, { from: "user", text: msg }, { from: "bot", text: getAnswer(msg) }]);
    setInput("");
  };

  return (
    <div className="pp-chatbot">
      {open && (
        <div className="pp-chat-window">
          <div className="pp-chat-header">
            <span>PitchPuffin Assistant</span>
            <button onClick={() => setOpen(false)}>X</button>
          </div>
          <div className="pp-chat-body">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "pp-msg user" : "pp-msg bot"}>{m.text}</div>
            ))}
          </div>
          <div className="pp-chat-quick">
            {FAQS.slice(1, 4).map((f) => (
              <button key={f.q} onClick={() => send(f.q)}>{f.q}</button>
            ))}
          </div>
          <div className="pp-chat-input">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type your question..." />
            <button onClick={() => send()}>Send</button>
          </div>
        </div>
      )}
      {!open && (
        <button className="pp-puffin-fab" onClick={() => setOpen(true)}>
          <img src={puffinImg} alt="Puffin Assistant" />
          <span className="pp-puffin-bubble">Hi! Ask me anything</span>
        </button>
      )}
    </div>
  );
}
