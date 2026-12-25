"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "@/app/components/auth/MemberAuthForm.module.css";

async function save(body: Record<string, string>): Promise<string | null> {
  try {
    const res = await fetch("/api/email-answer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) return null;
    return ((await res.json().catch(() => ({}))) as { message?: string }).message ?? "We couldn't save that.";
  } catch {
    return "We couldn't save that. Check your connection and try again.";
  }
}

export default function AnswerSaver({ token, question, choice, label, cityPath, cityName }: {
  token: string; question: string; choice: string; label: string; cityPath: string; cityName: string;
}) {
  const [state, setState] = useState<"saving" | "saved" | "form" | "error">(question === "dates" ? "form" : "saving");
  const [error, setError] = useState("");
  const [start, setStart] = useState(""); const [end, setEnd] = useState("");
  const once = useRef(false);

  useEffect(() => {
    if (question === "dates" || once.current) return;
    once.current = true;
    void save({ token, question, choice }).then((msg) => { if (msg) { setError(msg); setState("error"); } else setState("saved"); });
  }, [token, question, choice]);

  if (state === "form") return <>
    <h1 id="answer-heading">When&apos;s your trip?</h1>
    <p className={styles.intro}>We&apos;ll time hotel prices and pre-trip tips to your dates.</p>
    <form className={styles.form} onSubmit={async (e) => {
      e.preventDefault();
      setError("");
      const msg = await save({ token, question: "dates", start, end });
      if (msg) setError(msg); else setState("saved");
    }}>
      <label htmlFor="trip-start">First day</label>
      <input id="trip-start" type="date" required value={start} onChange={(e) => setStart(e.target.value)} />
      <label htmlFor="trip-end">Last day</label>
      <input id="trip-end" type="date" required min={start || undefined} value={end} onChange={(e) => setEnd(e.target.value)} />
      {error && <p className={styles.formError} role="alert">{error}</p>}
      <button type="submit" className={styles.primaryButton} disabled={!start || !end || end < start}>Save my dates</button>
    </form>
  </>;

  return <>
    <h1 id="answer-heading">{state === "saved" ? "Thanks, saved" : state === "error" ? "We couldn't save that" : "Saving…"}</h1>
    <p className={styles.intro} role="status">
      {state === "saved" ? (label ? `${label}. Our next emails will take this into account.` : "Your trip dates are saved. We'll time our tips to your trip.")
        : state === "error" ? `${error} You can also answer in your member home.` : "One moment."}
    </p>
    <Link prefetch={false} href={cityPath} className={styles.primaryButton}>Keep planning {cityName}</Link>
    <p className={styles.intro}><Link prefetch={false} href="/profile">Go to your member home</Link></p>
  </>;
}
