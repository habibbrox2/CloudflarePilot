import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  return (
    <main className="shell">
      <p className="eyebrow">CLOUD OPERATIONS</p>
      <h1>CloudflarePilot</h1>
      <p className="subtitle">
        Your Cloudflare workspace, under your control.
      </p>
      <section className="capabilities" aria-label="Product capabilities">
        {[
          "AI CloudOps Assistant",
          "Advanced DNS Toolkit",
          "Cloud Monitoring",
          "Workers & D1 Editor",
          "Offline Mode",
        ].map((item) => (
          <div className="capability" key={item}>
            <span aria-hidden="true" />
            {item}
          </div>
        ))}
      </section>
      <p className="locales">বাংলা · English</p>
      <footer>
        Independent project. Not affiliated with Cloudflare, Inc.
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
