"use client";

import { useId, useState, type FormEvent } from "react";
import styles from "./label.module.css";

const MAX_LENGTH = 750_000; // about 100,000+ words; matches LABEL_MAX_LENGTH on the server

// Saves the label on the server (/api/label); everyone sees the saved label.
export default function LabelBox({ initialLabel }: { initialLabel: string }) {
  const inputId = useId();
  const [text, setText] = useState("");
  const [label, setLabel] = useState(initialLabel);
  const [status, setStatus] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function copyLabel() {
    try {
      await navigator.clipboard.writeText(label);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't copy to the clipboard.");
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value || status === "saving") return;
    setStatus("saving");
    setError("");
    try {
      const response = await fetch("/api/label", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: value }), cache: "no-store",
      });
      const data = await response.json().catch(() => ({})) as { label?: string; message?: string };
      if (!response.ok || typeof data.label !== "string") throw new Error(data.message || "Couldn't save right now. Please try again.");
      setLabel(data.label);
      setText("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setStatus("idle");
    }
  }

  return (
    <>
      <form className={styles.form} onSubmit={save}>
        <label htmlFor={inputId} className={styles.fieldLabel}>Text</label>
        <div className={styles.row}>
          <textarea id={inputId} className={styles.input} value={text} maxLength={MAX_LENGTH} rows={10}
            onChange={(e) => setText(e.target.value)} placeholder="Type or paste your text" disabled={status === "saving"} />
          <button type="submit" className={styles.button} disabled={!text.trim() || status === "saving"}>
            {status === "saving" ? "Saving…" : "Save"}
          </button>
        </div>
        <p className={styles.count}>
          {text.trim() ? text.trim().split(/\s+/).length.toLocaleString("en-US") : 0} words · {text.length.toLocaleString("en-US")} / {MAX_LENGTH.toLocaleString("en-US")} characters
        </p>
        {error && <p role="alert" className={styles.error}>{error}</p>}
      </form>
      <div className={styles.saved} aria-live="polite">
        {label ? (
          <>
            <div className={styles.savedHead}>
              <span>Saved label:</span>
              <button type="button" className={styles.copyButton} onClick={copyLabel}>
                {copied ? "Copied!" : "Copy text"}
              </button>
            </div>
            <span className={styles.label}>{label}</span>
          </>
        ) : (
          "Nothing saved yet."
        )}
      </div>
    </>
  );
}
