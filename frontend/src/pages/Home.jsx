import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import "./Home.css";
import penguin from "../assets/penguin.png";

export default function Home() {
  const navigate = useNavigate();
  const [currency, setCurrency] = useState("INR");
  const userName = localStorage.getItem("userName");

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // Get started: scroll to pricing first, do not go directly to the request form.
  // Payment-first: show pricing, then plan -> /payment -> then /request.
  const startRequest = () => {
    scrollTo("pricing");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    navigate("/");
    window.location.reload();
  };

  // Pricing selection leads to payment page.
  // Payment fix: send a stable plan key (single / pro / agency) so Payment can read it directly.
  const goToCheckout = (plan) => {
    const planKeyMap = {
      "Single Proposal": "single",
      "Monthly Pro": "pro",
      Agency: "agency",
      single: "single",
      pro: "pro",
      agency: "agency",
    };
    const planKey = planKeyMap[plan] || "single";
    navigate(
      `/payment?plan=${encodeURIComponent(planKey)}&currency=${currency}`
    );
  };

  const plans = [
    {
      name: "Single Proposal",
      description: "Perfect for your next big opportunity.",
      price: currency === "INR" ? "₹499" : "$6",
      period: "/ proposal",
      features: [
        "1 professional PDF proposal",
        "Delivery within 24 hours",
        "1 revision",
        "Ready-to-send document",
      ],
      action: "Get a Proposal",
      featured: false,
    },
    {
      name: "Monthly Pro",
      description: "For freelancers who pitch regularly.",
      price: currency === "INR" ? "₹1,999" : "$24",
      period: "/ month",
      features: [
        "10 proposals every month",
        "Priority delivery",
        "Unlimited revisions",
        "Professional PDF formatting",
      ],
      action: "Choose Pro",
      featured: true,
    },
    {
      name: "Agency",
      description: "For teams building bigger businesses.",
      price: currency === "INR" ? "₹4,999" : "$59",
      period: "/ month",
      features: [
        "Unlimited proposals",
        "Dedicated support",
        "Your agency branding",
        "Consistent professional formatting",
      ],
      action: "Explore Agency",
      featured: false,
    },
  ];

  return (
    <main className="pp-home">

      {/* NAVBAR */}
      <header className="pp-navbar">
        <a
          className="pp-brand"
          href="#"
          aria-label="PitchPuffin home"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            });
          }}
        >
          <img src={penguin} alt="" />
          <span>
            pitch<span>puffin</span>
          </span>
          <small>by WhiskingMonkey</small>
        </a>

        <nav className="pp-nav-links">
          <button onClick={() => scrollTo("how-it-works")}>
            How it works
          </button>

          <button onClick={() => scrollTo("examples")}>
            What&apos;s included
          </button>

          <button onClick={() => scrollTo("pricing")}>
            Pricing
          </button>
        </nav>

        <div className="pp-nav-actions">
          {userName && (
            <span className="pp-welcome">
              Hi, {userName}
            </span>
          )}

          {/* Logout: show Logout when logged in, otherwise show Login */}
          {userName ? (
            <button
              className="pp-login"
              onClick={handleLogout}
            >
              Logout
            </button>
          ) : (
            <button
              className="pp-login"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          )}

          <button
            className="pp-login"
            onClick={() => navigate("/dashboard")}
          >
            Dashboard
          </button>

          <button
            className="pp-button pp-button-dark pp-nav-cta"
            onClick={startRequest}
          >
            Get started <span>↗</span>
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="pp-hero">
        <div className="pp-hero-copy">

          <div className="pp-eyebrow">
            <span className="pp-eyebrow-dot" />
            YOUR NEW PROPOSAL PARTNER
          </div>

          <h1>
            Your next client
            <br />
            deserves a
            <br />
            <span>better proposal.</span>
          </h1>

          <p className="pp-hero-description">
            You bring the opportunity. We bring the words, structure
            and design. Get a polished proposal PDF delivered straight
            to your inbox, ready to send.
          </p>

          <div className="pp-hero-actions">
            <button
              className="pp-button pp-button-coral"
              onClick={startRequest}
            >
              Create my proposal <span>↗</span>
            </button>

            <button
              className="pp-text-button"
              onClick={() => scrollTo("how-it-works")}
            >
              See how it works <span>↓</span>
            </button>
          </div>

          <div className="pp-trust-note">
            <div className="pp-mini-avatars">
              <span>F</span>
              <span>A</span>
              <span>W</span>
            </div>

            <p>
              <strong>Less paperwork. More pitching.</strong>
              <br />
              Made for freelancers and agencies.
            </p>
          </div>

        </div>

        {/* HERO VISUAL */}
        <div className="pp-hero-visual">

          <div className="pp-visual-label">
            A BETTER WAY TO PITCH
          </div>

          <div className="pp-doc-back" />

          <div className="pp-document">

            <div className="pp-doc-top">
              <div className="pp-doc-brand">
                <img src={penguin} alt="" />
                <span>pitchpuffin</span>
              </div>

              <span className="pp-doc-tag">
                PROJECT PROPOSAL
              </span>
            </div>

            <div className="pp-doc-content">

              <span className="pp-doc-kicker">
                A PROPOSAL FOR YOUR NEXT BIG IDEA
              </span>

              <h3>
                Let&apos;s build
                <br />
                something
                <br />
                <span>remarkable.</span>
              </h3>

              <p>
                A thoughtful approach to turning your vision into
                something real.
              </p>

              <div className="pp-doc-rule" />

              <div className="pp-doc-details">
                <div>
                  <small>PREPARED FOR</small>
                  <b>Your Client</b>
                </div>

                <div>
                  <small>PREPARED BY</small>
                  <b>Your Business</b>
                </div>
              </div>

              <div className="pp-doc-bottom">
                <span>STRATEGY · CREATIVITY · RESULTS</span>
                <span>01 / 06</span>
              </div>

            </div>
          </div>

          <div className="pp-float-card pp-float-delivery">
            <span className="pp-float-icon">✓</span>

            <div>
              <strong>Proposal ready!</strong>
              <small>Professionally designed PDF</small>
            </div>
          </div>

          <div className="pp-float-card pp-float-time">
            <span className="pp-clock">◷</span>

            <div>
              <strong>24 hours</strong>
              <small>Average delivery</small>
            </div>
          </div>

          <div className="pp-hero-decoration">✳</div>

        </div>
      </section>

      {/* VALUE STRIP */}
      <section className="pp-value-strip">

        <span>BUILT FOR PEOPLE WHO SELL IDEAS</span>

        <div className="pp-value-items">
          <div><b>01</b> Freelancers</div>
          <i />
          <div><b>02</b> Consultants</div>
          <i />
          <div><b>03</b> Creative studios</div>
          <i />
          <div><b>04</b> Agencies</div>
        </div>

      </section>

      {/* HOW IT WORKS */}
      <section
        className="pp-section pp-how"
        id="how-it-works"
      >

        <div className="pp-section-heading">

          <span className="pp-section-kicker">
            SIMPLE BY DESIGN
          </span>

          <h2>
            From your idea
            <br />
            to <span>their inbox.</span>
          </h2>

          <p>
            No blank pages. No design headaches. Just three simple steps.
          </p>

        </div>

        <div className="pp-steps">

          <article className="pp-step">
            <div className="pp-step-top">
              <span>01 / REQUEST</span>
              <span>↗</span>
            </div>

            <div className="pp-step-icon pp-icon-coral">
              ✎
            </div>

            <h3>Tell us what you&apos;re pitching.</h3>

            <p>
              Share your client details, project requirements,
              budget and timeline through our simple request form.
            </p>
          </article>

          <article className="pp-step">
            <div className="pp-step-top">
              <span>02 / CREATE</span>
              <span>↗</span>
            </div>

            <div className="pp-step-icon pp-icon-blue">
              ✳
            </div>

            <h3>We make it pitch-ready.</h3>

            <p>
              We turn your project information into a professionally
              written and designed proposal.
            </p>
          </article>

          <article className="pp-step">
            <div className="pp-step-top">
              <span>03 / DELIVER</span>
              <span>↗</span>
            </div>

            <div className="pp-step-icon pp-icon-yellow">
              ↗
            </div>

            <h3>Send it. Win the work.</h3>

            <p>
              Your finished PDF arrives by email. Forward it to
              your client and focus on what you do best.
            </p>
          </article>

        </div>
      </section>

      {/* WHAT'S INCLUDED */}
      <section
        className="pp-included"
        id="examples"
      >

        <div className="pp-included-copy">

          <span className="pp-section-kicker">
            MORE THAN A PRETTY PDF
          </span>

          <h2>
            Everything your
            <br />
            proposal <span>needs.</span>
          </h2>

          <p>
            A great proposal makes the value of your work clear.
            We bring all the important pieces together in one
            professional document.
          </p>

          <div className="pp-included-list">

            {[
              [
                "01",
                "A professional introduction",
                "Your business, client and project understanding.",
              ],
              [
                "02",
                "Scope and deliverables",
                "Clear inclusions, exclusions and project milestones.",
              ],
              [
                "03",
                "Transparent pricing",
                "A structured pricing table with payment terms.",
              ],
              [
                "04",
                "A clear next step",
                "An approval path that helps move the conversation forward.",
              ],
            ].map(([number, title, description]) => (

              <div
                className="pp-included-item"
                key={number}
              >
                <span>{number}</span>

                <div>
                  <strong>{title}</strong>
                  <p>{description}</p>
                </div>
              </div>

            ))}

          </div>
        </div>

        {/* PROPOSAL PREVIEW */}
        <div className="pp-preview-area">

          <div className="pp-preview-paper">

            <div className="pp-preview-head">
              <div>
                <img src={penguin} alt="" />
                <b>pitchpuffin</b>
              </div>

              <span>PROPOSAL / 2026</span>
            </div>

            <div className="pp-preview-title">
              <small>PROJECT PROPOSAL</small>

              <h3>
                Digital
                <br />
                <span>Growth</span>
                <br />
                Partnership
              </h3>

              <p>
                A proposal prepared with your next milestone in mind.
              </p>
            </div>

            <div className="pp-preview-section">
              <b>01 &nbsp; PROJECT OVERVIEW</b>

              <div className="pp-skeleton pp-skeleton-long" />
              <div className="pp-skeleton pp-skeleton-medium" />
              <div className="pp-skeleton pp-skeleton-long" />
            </div>

            <div className="pp-preview-section">
              <b>02 &nbsp; INVESTMENT</b>

              <div className="pp-preview-price">
                <span>Project investment</span>
                <strong>₹ XX,XXX</strong>
              </div>
            </div>

            <div className="pp-preview-footer">
              YOUR NEXT CHAPTER STARTS HERE.
            </div>

          </div>

          <div className="pp-preview-stamp">
            MADE
            <br />
            TO PITCH
          </div>

          <div className="pp-preview-caption">
            A document that does your work justice.
          </div>

        </div>
      </section>

      {/* PRICING AND PAYMENT */}
      <section
        className="pp-section pp-pricing"
        id="pricing"
      >

        <div className="pp-section-heading pp-center">

          <span className="pp-section-kicker">
            STRAIGHTFORWARD PRICING
          </span>

          <h2>
            Good pitches.
            <br />
            <span>Clear prices.</span>
          </h2>

          <p>
            Choose a plan that works for the way you do business.
          </p>

          <div className="pp-currency-switch">

            <button
              className={currency === "INR" ? "selected" : ""}
              onClick={() => setCurrency("INR")}
            >
              ₹ INR
            </button>

            <button
              className={currency === "USD" ? "selected" : ""}
              onClick={() => setCurrency("USD")}
            >
              $ USD
            </button>

          </div>

        </div>

        <div className="pp-plans">

          {plans.map((plan) => (

            <article
              className={`pp-plan ${
                plan.featured ? "pp-plan-featured" : ""
              }`}
              key={plan.name}
            >

              {plan.featured && (
                <div className="pp-popular">
                  MOST POPULAR
                </div>
              )}

              <div className="pp-plan-heading">
                <h3>{plan.name}</h3>
                <p>{plan.description}</p>
              </div>

              <div className="pp-plan-price">
                <strong>{plan.price}</strong>
                <span>{plan.period}</span>
              </div>

              <div className="pp-plan-divider" />

              <span className="pp-feature-label">
                WHAT&apos;S INCLUDED
              </span>

              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <span>✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              {/* PAYMENT FIRST */}
              <button
                className={`pp-button ${
                  plan.featured
                    ? "pp-button-coral"
                    : "pp-button-dark"
                }`}
                onClick={() => goToCheckout(plan.name)}
              >
                {plan.action} <span>↗</span>
              </button>

            </article>

          ))}

        </div>

        <p className="pp-pricing-note">
          Secure your proposal service with payment first.
          Your client pays you separately for the project.
        </p>

      </section>

      {/* FINAL CTA */}
      <section className="pp-final-cta">

        <div className="pp-cta-decoration">✳</div>

        <span>YOUR NEXT OPPORTUNITY IS WAITING</span>

        <h2>
          Stop writing proposals.
          <br />
          <i>Start winning projects.</i>
        </h2>

        <p>
          Tell us what you&apos;re working on. We&apos;ll take it from there.
        </p>

        <button
          className="pp-button pp-button-light"
          onClick={() => scrollTo("pricing")}
        >
          View plans & pricing <span>↗</span>
        </button>

        <small>
          Built for ambitious freelancers and agencies.
        </small>

      </section>

      {/* FOOTER */}
      <footer className="pp-footer">

        <div className="pp-footer-main">

          {/* BRAND */}
          <div className="pp-footer-brand">

            <div className="pp-brand pp-footer-logo">
              <img src={penguin} alt="" />

              <span>
                pitch<span>puffin</span>
              </span>
            </div>

            <p>
              Great work deserves great proposals. We help
              freelancers and agencies present their ideas professionally.
            </p>

            <a
              href="https://whiskingmonkey.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              A WhiskingMonkey product ↗
            </a>

          </div>

          {/* EXPLORE */}
          <div className="pp-footer-col">

            <b>EXPLORE</b>

            <button onClick={() => scrollTo("how-it-works")}>
              How it works
            </button>

            <button onClick={() => scrollTo("examples")}>
              What&apos;s included
            </button>

            <button onClick={() => scrollTo("pricing")}>
              Pricing
            </button>

          </div>

          {/* ACCOUNT AND ADMIN */}
          <div className="pp-footer-col">

            <b>YOUR ACCOUNT</b>

            <button onClick={() => navigate("/login")}>
              Login
            </button>

            <button onClick={() => navigate("/signup")}>
              Sign up
            </button>

            <button onClick={() => navigate("/dashboard")}>
              Dashboard
            </button>

            <button onClick={() => navigate("/request")}>
              Request proposal
            </button>

            {userName && (
              <button onClick={handleLogout} style={{ color: "#FF694F" }}>
                Logout →
              </button>
            )}

            <button
              onClick={() => navigate("/admin")}
              style={{ color: "#FF694F" }}
            >
              Admin Panel →
            </button>

          </div>

          {/* INFORMATION */}
          <div className="pp-footer-col">

            <b>INFORMATION</b>

            <button onClick={() => navigate("/privacy-policy")}>
              Privacy policy
            </button>

            <button onClick={() => navigate("/terms")}>
              Terms of service
            </button>

            <button onClick={() => navigate("/disclaimer")}>
              Disclaimer
            </button>

          </div>

        </div>

        <div className="pp-footer-bottom">

          <span>
            © 2026 PitchPuffin. All rights reserved.
          </span>

          <span>
            Built once. Pitched better. Built to grow.
          </span>

        </div>

      </footer>

    </main>
  );
}

