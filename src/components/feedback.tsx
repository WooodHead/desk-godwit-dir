import { useState, useEffect, type FormEvent } from "react";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { labels } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

export function FeedbackModal({ open, onClose, locale }: { open: boolean; onClose: () => void; locale: SiteLocale }) {
  const t = labels(locale);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function send(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/feedback", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId: crypto.randomUUID(), message, email, locale, category: "other", website: "" }),
    });
    if (res.ok) { trackEvent("feedback_sent", "modal"); setStatus(t.feedbackSent); setMessage(""); }
    else setStatus("Could not send feedback right now.");
  }

  return (
    <div className="dg-modal-bg" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="dg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="dg-band-head">
          <h2>{t.sendFeedback}</h2>
          <button type="button" className="dg-modal-x" onClick={onClose} aria-label="Close">×</button>
        </div>
        <form className="dg-form" onSubmit={send}>
          <label>{t.yourMessage}<textarea required minLength={5} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
          <label>{t.optionalEmail}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <button type="submit" className="dg-btn-primary">{t.sendFeedback}</button>
          {status && <p className="dg-ok">{status}</p>}
        </form>
      </div>
    </div>
  );
}
