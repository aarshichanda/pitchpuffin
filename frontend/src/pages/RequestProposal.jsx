import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RequestProposal.css";
import penguin from "../assets/penguin.png";

const THEMES = [
  "Clean & Minimal",
  "Bold & Colorful",
  "Premium & Dark",
  "Corporate & Professional",
  "Creative & Playful",
  "Elegant & Soft",
  "Let PitchPuffin Decide",
];

const ACCEPTED_TYPES = ".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt";

export default function RequestProposal() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    yourName: "",
    yourEmail: "",
    clientName: "",
    projectTitle: "",
    projectDetails: "",
    budget: "",
    proposalNeededBy: "",
    projectTimeline: "",
    proposalSize: "Medium 4-6 pages",
    theme: "Let PitchPuffin Decide",
    tone: "English",
  });

  const [ownFiles, setOwnFiles] = useState([]);
  const [clientFiles, setClientFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const today = new Date().toISOString().split("T")[0];
  const maxDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const handleOwnFiles = (event) => {
    setOwnFiles(Array.from(event.target.files || []));
  };

  const handleClientFiles = (event) => {
    setClientFiles(Array.from(event.target.files || []));
  };

  const removeOwnFile = (index) => {
    setOwnFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeClientFile = (index) => {
    setClientFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);

    try {
      // Backend uses express.json only, no multer. Must send JSON, NOT FormData.
      // FormData makes req.body empty on backend, so backend says Missing required fields.
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const toBase64 = (file) => new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ name: file.name, type: file.type, data: reader.result.split(",")[1] });
        reader.onerror = () => resolve({ name: file.name, type: file.type, data: "" });
        reader.readAsDataURL(file);
      });
      // Upload to Cloudinary first - get URLs, DB keeps only URLs
      // If Cloudinary is not configured on the server, skip upload gracefully and proceed without file URLs
      const uploadFiles = async (files) => {
        if (!files.length) return { names: [], urls: [] };
        const fd = new FormData();
        files.forEach(f => fd.append("files", f));
        try {
          const up = await fetch(`${apiUrl}/api/upload`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
          if (!up.ok) {
            console.warn("File upload failed, continuing without attachments");
            return { names: files.map(f => f.name), urls: [] };
          }
          const d = await up.json();
          return { names: (d.files||[]).map(x=>x.name), urls: (d.files||[]).map(x=>x.url) };
        } catch {
          console.warn("File upload error, continuing without attachments");
          return { names: files.map(f => f.name), urls: [] };
        }
      };
      const ownUp = await uploadFiles(ownFiles);
      const clientUp = await uploadFiles(clientFiles);
      const ownDocsData = [];
      const clientDocsData = [];
      console.log("SUBMIT PAYLOAD:", { ...form, ownDocs: ownFiles.map((f) => f.name), clientDocs: clientFiles.map((f) => f.name) });
      console.log("API URL:", `${apiUrl}/api/request-proposal`);
      const response = await fetch(`${apiUrl}/api/request-proposal`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          ownDocs: ownUp.names,
          clientDocs: clientUp.names,
          ownDocsFiles: ownDocsData,
          ownDocsUrls: ownUp.urls,
          clientDocsFiles: clientDocsData,
          clientDocsUrls: clientUp.urls,
        }),
      });

      if (response.ok) {
        alert("Request Received - We will email your PDF soon");
        navigate("/dashboard");
      } else {
        const data = await response.json().catch(() => ({}));
        console.log("SERVER ERROR:", response.status, data);
        setError(`Server ${response.status} - ${data.msg || "Request failed. Please try again."}`);
      }
    } catch (err) {
      setError(err.message || "Server not responding. Please check backend and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pp-request">
      <header className="pp-request-nav">
        <div className="pp-request-logo" onClick={() => navigate("/")}>
          <img src={penguin} alt="PitchPuffin" />
          <span>
            pitch<span>puffin</span>
          </span>
        </div>
        <div className="pp-request-nav-actions">
          <button type="button" onClick={() => navigate("/")}>
            Home
          </button>
          <button type="button" onClick={() => navigate("/dashboard")}>
            Dashboard
          </button>
        </div>
      </header>

      <main className="pp-request-wrap">
        <span className="pp-request-kicker">REQUEST PROPOSAL</span>
        <h1>Request Proposal</h1>
        <p className="pp-request-sub">
          Fill details. Our team will design your PDF and email it to you.
        </p>

        {error && <div className="pp-request-error">{error}</div>}

        <form onSubmit={submit} className="pp-request-form">
          <div className="pp-request-grid">
            <div className="pp-field">
              <label>Your Name</label>
              <input
                required
                value={form.yourName}
                onChange={(e) => setField("yourName", e.target.value)}
                placeholder="Your full name"
              />
            </div>

            <div className="pp-field">
              <label>Your Email</label>
              <input
                required
                type="email"
                value={form.yourEmail}
                onChange={(e) => setField("yourEmail", e.target.value)}
                placeholder="you@email.com"
              />
            </div>
          </div>

          <div className="pp-field">
            <label>Your Client Name / Business</label>
            <input
              required
              value={form.clientName}
              onChange={(e) => setField("clientName", e.target.value)}
              placeholder="Client business name"
            />
          </div>

          <div className="pp-field">
            <label>Project Title</label>
            <input
              required
              value={form.projectTitle}
              onChange={(e) => setField("projectTitle", e.target.value)}
              placeholder="e.g. Brand Promotion Proposal"
            />
          </div>

          <div className="pp-field">
            <label>Project Details</label>
            <textarea
              required
              rows={5}
              value={form.projectDetails}
              onChange={(e) => setField("projectDetails", e.target.value)}
              placeholder="What does your client want? What should we include?"
            />
          </div>

          <div className="pp-request-grid">
            <div className="pp-field">
              <label>Budget (Optional)</label>
              <input
                value={form.budget}
                onChange={(e) => setField("budget", e.target.value)}
                placeholder="e.g. 50000"
              />
            </div>

            <div className="pp-field">
              <label>Project Timeline for Client</label>
              <input
                value={form.projectTimeline}
                onChange={(e) => setField("projectTimeline", e.target.value)}
                placeholder="e.g. 2 Weeks / 1 Month"
              />
            </div>
          </div>

          <div className="pp-field">
            <label>Proposal Needed By - Max 7 Days</label>
            <input
              required
              type="date"
              min={today}
              max={maxDate}
              value={form.proposalNeededBy}
              onChange={(e) => setField("proposalNeededBy", e.target.value)}
            />
            <span className="pp-hint">
              You can select up to 7 days from today.
            </span>
          </div>

          <div className="pp-request-grid">
            <div className="pp-field">
              <label>Proposal Size</label>
              <select
                value={form.proposalSize}
                onChange={(e) => setField("proposalSize", e.target.value)}
              >
                <option>Short 2-3 pages</option>
                <option>Medium 4-6 pages</option>
                <option>Detailed 7-10 pages</option>
              </select>
            </div>

            <div className="pp-field">
              <label>Theme</label>
              <select
                value={form.theme}
                onChange={(e) => setField("theme", e.target.value)}
              >
                {THEMES.map((theme) => (
                  <option key={theme}>{theme}</option>
                ))}
              </select>
            </div>

            <div className="pp-field">
              <label>Proposal Tone / Language</label>
              <select
                value={form.tone}
                onChange={(e) => setField("tone", e.target.value)}
              >
                <option>English</option>
                <option>Hinglish</option>
                <option>Hindi</option>
              </select>
            </div>
          </div>

          <div className="pp-attach-section">
            <h2>Attachments</h2>
            <p className="pp-attach-intro">
              Add extra documents if you want us to use them in your
              proposal. Both sections are optional.
            </p>

            <div className="pp-attach-box">
              <div className="pp-attach-head">
                <span className="pp-attach-number">01</span>
                <div>
                  <h3>Your Business Documents</h3>
                  <p>
                    Share your own company documents. For example, your
                    portfolio, brochure, price list, or company profile.
                  </p>
                </div>
              </div>

              <label className="pp-upload-btn">
                Choose Files - Your Business
                <input
                  type="file"
                  multiple
                  accept={ACCEPTED_TYPES}
                  onChange={handleOwnFiles}
                  hidden
                />
              </label>

              {ownFiles.length === 0 ? (
                <p className="pp-no-file">
                  No file selected - PDF, images or docs
                </p>
              ) : (
                <ul className="pp-file-list">
                  {ownFiles.map((file, index) => (
                    <li key={`${file.name}-${index}`}>
                      <span>{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeOwnFile(index)}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pp-attach-box">
              <div className="pp-attach-head">
                <span className="pp-attach-number">02</span>
                <div>
                  <h3>Client Business Documents</h3>
                  <p>
                    Share documents related to your client business. For
                    example, client brief, client website details, or
                    reference documents shared by your client.
                  </p>
                </div>
              </div>

              <label className="pp-upload-btn">
                Choose Files - Client Business
                <input
                  type="file"
                  multiple
                  accept={ACCEPTED_TYPES}
                  onChange={handleClientFiles}
                  hidden
                />
              </label>

              {clientFiles.length === 0 ? (
                <p className="pp-no-file">
                  No file selected - PDF, images or docs
                </p>
              ) : (
                <ul className="pp-file-list">
                  {clientFiles.map((file, index) => (
                    <li key={`${file.name}-${index}`}>
                      <span>{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeClientFile(index)}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <button
            className="pp-request-submit"
            disabled={loading}
            type="submit"
          >
            {loading ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      </main>
    </div>
  );
}
