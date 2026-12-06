"use client";

import { useState, type ReactNode } from "react";
import {
  PROFILE_SECTIONS, currentSection, effectiveAnswers, isAnswered, profilePercent, sectionDone, tripIsStale,
  type ProfileAnswers, type ProfileQuestion, type ProfileSection,
} from "@/app/lib/profile-sections";
import styles from "./profile.module.css";

const NOT_NOW_KEY = "ta-profile-not-now";
const DAY = 86_400_000;

/** Hidden with "Not now" for this visit (this browser tab). Storage can be blocked, so it's optional. */
export function hiddenThisVisit(): boolean {
  try { return sessionStorage.getItem(NOT_NOW_KEY) === "1"; } catch { return false; }
}
function hideThisVisit() {
  try { sessionStorage.setItem(NOT_NOW_KEY, "1"); } catch { /* still hidden until reload */ }
}

export async function postAnswer(question: string, value: unknown, extra?: { start: string; end: string }): Promise<string | null> {
  try {
    const res = await fetch("/api/profile/answer", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, value, ...extra }),
    });
    if (res.ok) return null;
    const body = await res.json().catch(() => ({})) as { message?: string };
    return body.message ?? "We couldn’t save that. Please try again.";
  } catch {
    return "We couldn’t save that. Check your connection and try again.";
  }
}

const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);

function Question({ q, answers, now, onSave }: {
  q: ProfileQuestion; answers: ProfileAnswers; now: number;
  onSave: (question: ProfileQuestion["id"], value: string | string[], extra?: { start: string; end: string }) => Promise<boolean>;
}) {
  const saved = answers[q.id as keyof ProfileAnswers];
  const [picked, setPicked] = useState<string[]>(Array.isArray(saved) ? saved : []);
  const [text, setText] = useState(typeof saved === "string" && q.kind === "text" ? saved : "");
  const [exact, setExact] = useState(false);
  const [start, setStart] = useState(answers.tripStart ?? "");
  const [end, setEnd] = useState(answers.tripEnd ?? "");
  const [busy, setBusy] = useState(false);
  const answered = isAnswered(q, answers);
  const save = async (value: string | string[], extra?: { start: string; end: string }) => {
    setBusy(true);
    await onSave(q.id, value, extra);
    setBusy(false);
  };

  return <div className={`${styles.q} ${answered ? styles.answered : ""}`}>
    <h4 id={`q-${q.id}`}>{q.question}</h4>
    <p className={styles.unlock}>{q.unlock}</p>
    {q.kind === "text" ? <form className={styles.textRow} onSubmit={e => { e.preventDefault(); if (text.trim().length >= 2) save(text.trim()); }}>
      <input aria-labelledby={`q-${q.id}`} value={text} maxLength={80} autoComplete="address-level2" placeholder="e.g. Boston"
        onChange={e => setText(e.target.value)} />
      <button type="submit" className={styles.smallButton} disabled={busy || text.trim().length < 2}>Save</button>
    </form> : <>
      <div className={styles.chips} role="group" aria-labelledby={`q-${q.id}`}>
        {q.choices?.map(c => {
          const on = q.kind === "multi" ? picked.includes(c.value) : saved === c.value || (c.value === "exact" && exact);
          return <button key={c.value} type="button" aria-pressed={on} disabled={busy}
            className={`${styles.chip} ${on ? styles.chipOn : ""}`}
            onClick={() => {
              if (q.kind === "multi") {
                setPicked(p => p.includes(c.value) ? p.filter(v => v !== c.value) : p.length >= (q.maxChoices ?? 99) ? p : [...p, c.value]);
              } else if (c.value === "exact") setExact(true);
              else { setExact(false); save(c.value); }
            }}>{c.label}</button>;
        })}
      </div>
      {q.kind === "multi" && <button type="button" className={styles.smallButton} disabled={busy || !picked.length}
        onClick={() => save(picked)}>Save</button>}
      {exact && <form className={styles.dates} onSubmit={e => { e.preventDefault(); if (start && end) save("exact", { start, end }); }}>
        <label>From <input type="date" value={start} min={isoDay(now)} onChange={e => setStart(e.target.value)} required /></label>
        <label>To <input type="date" value={end} min={start || isoDay(now)} max={isoDay(now + 730 * DAY)} onChange={e => setEnd(e.target.value)} required /></label>
        <button type="submit" className={styles.smallButton} disabled={busy || !start || !end || end < start}>Save dates</button>
      </form>}
    </>}
  </div>;
}

/** The profile card: overall %, then only the highest-priority section that isn't complete. */
export default function ProfileCard({ answers, now, forcedSectionId, onSaved, onClose }: {
  answers: ProfileAnswers; now: number; forcedSectionId: string | null;
  onSaved: (next: ProfileAnswers) => void; onClose: () => void;
}) {
  const [justFinished, setJustFinished] = useState<string | null>(null);
  const [error, setError] = useState("");
  const eff = effectiveAnswers(answers, now);
  const percent = profilePercent(answers, now);
  const forced = forcedSectionId ? PROFILE_SECTIONS.find(s => s.id === forcedSectionId) ?? null : null;
  const section: ProfileSection | null = forced ?? currentSection(answers, now);
  const done = PROFILE_SECTIONS.filter(s => sectionDone(s, eff));
  const stale = section?.id === "trip" && tripIsStale(answers, now);

  async function save(question: ProfileQuestion["id"], value: string | string[], extra?: { start: string; end: string }) {
    setError("");
    const message = await postAnswer(question, value, extra);
    if (message) { setError(message); return false; }
    const next: ProfileAnswers = { ...eff, [question]: value };
    if (question === "destination") {
      Object.assign(next, { tripUpdatedAt: new Date().toISOString(), timing: undefined, tripStart: undefined, tripEnd: undefined });
    }
    if (question === "timing") Object.assign(next, { tripStart: extra?.start, tripEnd: extra?.end });
    if (section && !sectionDone(section, eff) && sectionDone(section, next)) setJustFinished(section.title);
    else if (forced && sectionDone(forced, next)) onClose();
    onSaved(next);
    return true;
  }

  if (!section && !justFinished) return null;
  const index = section ? PROFILE_SECTIONS.indexOf(section) : -1;
  const next = justFinished ? currentSection(answers, now) : null;

  return <section className={`${styles.card} ${styles.complete}`} aria-labelledby="complete-h" id="profile-card">
    <div className={styles.phead}>
      <div>
        <p className={styles.eyebrow} id="complete-h">Your profile</p>
        <p className={styles.meterNum}>{percent}%<small> complete</small></p>
      </div>
      <p className={styles.why}>The more you tell us, the better we can tailor your guides, tips and hotel picks to your trip. Every question is optional.</p>
    </div>
    <div className={styles.bar} role="progressbar" aria-labelledby="complete-h" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <span style={{ width: `${percent}%` }} />
    </div>
    {justFinished ? <div className={styles.celebrate} role="status">
      ✓ {justFinished} complete. {next ? <>Next up: {next.title}. <button type="button" onClick={() => setJustFinished(null)}>Continue</button></>
        : "Your profile is complete. Thank you!"}
    </div> : section && <div className={styles.sec}>
      <div className={styles.secHead}>
        <span className={styles.ico} aria-hidden="true">{index + 1}</span>
        <span className={styles.secTitle}>
          <b>{section.title}{section.isNew && <span className={styles.badgeNew}>NEW</span>}</b>
          <small>{stale ? "Your last trip has passed. Planning another one?" : `Section ${index + 1} of ${PROFILE_SECTIONS.length}`}</small>
        </span>
        <span className={styles.secProgress}>{section.questions.filter(q => isAnswered(q, eff)).length} of {section.questions.length} answered</span>
      </div>
      <div className={styles.secBody}>
        {section.questions.filter(q => q.id !== "timing" || !!eff.destination).map(q => <Question key={`${q.id}-${eff.destination ?? ""}`} q={q} answers={eff} now={now} onSave={save} />)}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.secFoot}>
          <span>{forced ? "Change any answer above." : "Takes a few seconds · we'll keep this here until it's done"}</span>
          <button type="button" onClick={() => { if (!forced) hideThisVisit(); onClose(); }}>{forced ? "Done" : "Not now"}</button>
        </div>
      </div>
    </div>}
    {done.length > 0 && <p className={styles.doneList}>
      Done: {done.map(d => <b key={d.id}>✓ {d.title}</b>).reduce<ReactNode[]>((acc, el, i) => i ? [...acc, " · ", el] : [el], [])}
      {" · "}<a href="#account-h">Edit in Account</a>
    </p>}
  </section>;
}
