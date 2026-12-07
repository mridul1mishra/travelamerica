"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMember } from "@/app/components/auth/MemberProvider";
import { authClient } from "@/app/lib/auth-client";
import { orderGuides, type PlacedGuide } from "@/app/lib/member-guides";
import { PROFILE_SECTIONS, TRIP_CITIES, effectiveAnswers, sectionDone, type ProfileAnswers } from "@/app/lib/profile-sections";
import type { MemberHome } from "@/app/lib/member-profile";
import ProfileCard, { hiddenThisVisit } from "./ProfileCard";
import styles from "./profile.module.css";

const CITY_NAMES: Record<string, string> = Object.fromEntries(TRIP_CITIES.map(c => [c.value, c.label]));
const TIMING: Record<string, string> = { "next-month": "next month", "2-3-months": "in 2–3 months", "later-this-year": "later this year" };
const PERK_CITIES = [["nyc", "New York City"], ["la", "Los Angeles"], ["orlando", "Orlando"], ["lasvegas", "Las Vegas"]] as const;

const longDate = (iso: string | null | undefined) => {
  if (!iso) return null;
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
};

function nextTripText(a: ProfileAnswers): string | null {
  if (!a.destination) return null;
  if (a.destination === "not-sure") return "Not decided yet";
  const city = CITY_NAMES[a.destination] ?? a.destination;
  if (a.timing === "exact" && a.tripStart && a.tripEnd) return `${city}, ${longDate(a.tripStart)} – ${longDate(a.tripEnd)}`;
  return a.timing && TIMING[a.timing] ? `${city}, ${TIMING[a.timing]}` : city;
}

const COVER: Record<PlacedGuide["cover"], string> = { orlando: styles.cOrl, nyc: styles.cNyc, la: styles.cLa, lasvegas: styles.cLv, plan: styles.cPlan, soon: styles.cSoon };

function GuideCard({ g, highlight }: { g: PlacedGuide; highlight: boolean }) {
  return <article className={`${styles.card} ${styles.guide} ${highlight ? styles.target : ""}`}>
    <div className={`${styles.cover} ${COVER[g.cover]}`}>{g.label}</div>
    <h3>{g.title}</h3>
    <p>{g.description}</p>
    <div className={styles.meta}>
      {g.tag === "sent" && <span className={`${styles.tag} ${styles.tagSent}`}>Sent to you</span>}
      {g.tag === "trip" && <span className={`${styles.tag} ${styles.tagTrip}`}>For your next trip</span>}
      <span className={styles.tag}>{g.meta}</span>
    </div>
    <div className={styles.btns}>
      {/* Plain links: PDFs are files, not pages for the router to prefetch. */}
      {g.href && (g.href.endsWith("/pdf") || g.href.startsWith("/guides/checklists/") ? <a className={styles.btn} href={g.href}>{g.buttonLabel}</a>
        : <Link prefetch={false} className={styles.btn} href={g.href}>{g.buttonLabel}</Link>)}
      {g.pdfHref && <a className={`${styles.btn} ${styles.ghost}`} href={g.pdfHref}>PDF</a>}
    </div>
  </article>;
}

export default function MemberHomeClient({ home, fallback, expiredGuide, now }: {
  home: MemberHome | null;
  fallback: { name: string; email: string; phone: string | null };
  expiredGuide: string | null;
  now: number;
}) {
  const { invalidate } = useMember();
  const [answers, setAnswers] = useState<ProfileAnswers>(home?.answers ?? {});
  const [showCard, setShowCard] = useState(!!home);
  const [forcedSection, setForcedSection] = useState<string | null>(null);
  const [guideEmails, setGuideEmails] = useState(home?.guideEmails ?? false);
  const [prefBusy, setPrefBusy] = useState(false);
  const [prefError, setPrefError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const confirmation = useRef<HTMLDialogElement>(null);
  const deleting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // "Not now" lasts for this visit; it's read after hydration because storage lives in the browser.
  useEffect(() => { if (hiddenThisVisit()) setShowCard(false); }, []);

  const name = (home?.name || fallback.name).trim();
  const firstName = name.split(/\s+/)[0];
  const email = home?.email || fallback.email;
  const eff = effectiveAnswers(answers, now);
  const tripCity = eff.destination && eff.destination !== "not-sure" ? eff.destination : null;
  const requested = home?.requestedGuide ?? home?.requestedCity ?? expiredGuide;
  const { top, more } = orderGuides(requested, tripCity);
  const expiredName = expiredGuide ? CITY_NAMES[expiredGuide] : null;
  const doneSections = PROFILE_SECTIONS.filter(s => sectionDone(s, eff));

  function editSection(id: string) {
    setForcedSection(id);
    setShowCard(true);
    requestAnimationFrame(() => document.getElementById("profile-card")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  async function toggleGuideEmails() {
    const on = !guideEmails;
    setPrefBusy(true); setPrefError("");
    try {
      const res = await fetch("/api/profile/email-preferences", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ guideEmails: on }),
      });
      if (!res.ok) throw new Error("save failed");
      setGuideEmails(on);
    } catch {
      setPrefError("We couldn’t save that. Please try again.");
    }
    setPrefBusy(false);
  }

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true); setSignOutError("");
    try {
      const response = await authClient.signOut();
      if (response.error) throw new Error("Sign out unavailable");
      invalidate();
      window.location.replace("/");
    } catch {
      setSignOutError("We couldn't sign you out. Please try again.");
      setSigningOut(false);
    }
  }

  async function deleteAccount() {
    if (deleting.current) return;
    deleting.current = true;
    setBusy(true); setError("");
    try {
      const result = await authClient.deleteUser({});
      if (result.error?.code === "SESSION_EXPIRED" || result.error?.status === 401) {
        setError("Sign out and sign back in, then return to your profile to delete your account.");
      } else if (result.error) {
        setError("We couldn't delete your account. Please try again.");
      } else {
        window.location.replace("/");
        return;
      }
    } catch {
      setError("We couldn't confirm the deletion. Reload your profile to check your account.");
    }
    deleting.current = false;
    setBusy(false);
  }

  return <>
    <p className={styles.eyebrow}>Your member home</p>
    <h1 className={styles.title}>{firstName ? `Hi ${firstName}` : "Welcome back"}</h1>
    <p className={styles.lead}>Your free Travels Americas account. Your guides, hotel ratings and prices, and your account settings, all in one place.</p>

    {expiredName && <div className={styles.banner} role="status">
      <b>Your personal email link has expired</b>, but your {expiredName} itinerary is still here. Open it below any time while you&apos;re signed in.
    </div>}

    {home && showCard && <ProfileCard answers={answers} now={now} forcedSectionId={forcedSection}
      onSaved={setAnswers} onClose={() => { setForcedSection(null); setShowCard(false); }} />}

    <section className={styles.block} aria-labelledby="guides-h">
      <div className={styles.blockHead}><h2 id="guides-h">Your guides</h2><p>Free for members. View online or save the PDF.</p></div>
      <div className={styles.guides}>
        {top.map(g => <GuideCard key={g.id} g={g} highlight={!!expiredGuide && g.city === expiredGuide} />)}
      </div>
      {more.length > 0 && <>
        <h3 className={styles.moreHead}>More free guides</h3>
        <div className={styles.more}>
          {more.map(g => <div key={g.id} className={`${styles.mrow} ${g.comingSoon ? styles.soon : ""}`}>
            <span className={`${styles.mdot} ${COVER[g.cover]}`} aria-hidden="true" />
            <span className={styles.mtext}><b>{g.title}</b><small>{g.comingSoon ? g.description : g.meta}</small></span>
            {g.comingSoon ? <span className={styles.tag}>Coming soon</span>
              : g.href?.endsWith("/pdf") || g.href?.startsWith("/guides/checklists/") ? <a className={`${styles.btn} ${styles.ghost}`} href={g.href}>{g.buttonLabel}</a>
                : <Link prefetch={false} className={`${styles.btn} ${styles.ghost}`} href={g.href ?? "/profile"}>{g.buttonLabel}</Link>}
          </div>)}
        </div>
      </>}
    </section>

    <section className={styles.block} aria-labelledby="perks-h">
      <div className={styles.blockHead}><h2 id="perks-h">Member perks</h2><p>Unlocked with your account</p></div>
      <div className={`${styles.card} ${styles.perks}`}>
        <div className={styles.perksIntro}>
          <h3>Hotel ratings and live prices</h3>
          <p>See Google ratings and reviews and check prices for your dates on every hotel we list. Visitors who aren&apos;t signed in can&apos;t see these.</p>
        </div>
        <div className={styles.cities}>
          {PERK_CITIES.map(([id, label]) => <Link key={id} prefetch={false} className={styles.city} href={`/destination/${id}/hotel`}>
            <span><b>{label}</b><small>Hotels with ratings and prices</small></span><span className={styles.arrow} aria-hidden="true">→</span>
          </Link>)}
        </div>
      </div>
    </section>

    <section className={styles.block} aria-labelledby="account-h">
      <div className={styles.blockHead}><h2 id="account-h">Account</h2></div>
      <div className={styles.accountGrid}>
        <div className={`${styles.card} ${styles.panel}`}>
          <h3>Your details</h3>
          <dl className={styles.details}>
            <dt>Name</dt><dd>{name || "Not provided"}</dd>
            <dt>Email</dt><dd>{email || "Not provided"}</dd>
            <dt>Phone</dt><dd>{(home ? home.phone : fallback.phone) || "Not provided"}</dd>
            {home && <>
              <dt>Home city</dt><dd>{eff.homeCity || <span className={styles.muted}>Not set</span>}
                {" · "}<button type="button" className={styles.linkButton} onClick={() => editSection("about")}>{eff.homeCity ? "Change" : "Add"}</button></dd>
              <dt>Next trip</dt><dd>{nextTripText(eff) ?? <span className={styles.muted}>Not set</span>}
                {" · "}<button type="button" className={styles.linkButton} onClick={() => editSection("trip")}>{eff.destination ? "Change" : "Add"}</button></dd>
            </>}
            {home?.memberSince && <><dt>Member since</dt><dd>{longDate(home.memberSince)}</dd></>}
          </dl>
          {home && doneSections.some(s => s.id !== "trip" && s.id !== "about") && <p className={styles.answersLine}>
            Your answers: {doneSections.filter(s => s.id !== "trip" && s.id !== "about").map((s, i) => <span key={s.id}>
              {i > 0 && " · "}<button type="button" className={styles.linkButton} onClick={() => editSection(s.id)}>{s.title}</button>
            </span>)}
          </p>}
        </div>
        <div className={`${styles.card} ${styles.panel}`}>
          <h3>Email preferences</h3>
          {home ? <div className={styles.toggleRow}>
            <span id="guide-emails-label">Travel guide emails<small>Your guide and a few follow-up tips</small></span>
            <button type="button" role="switch" aria-checked={guideEmails} aria-labelledby="guide-emails-label" disabled={prefBusy}
              className={`${styles.switch} ${guideEmails ? styles.switchOn : ""}`} onClick={toggleGuideEmails} />
          </div> : <p className={styles.muted}>Email preferences are unavailable right now. Please try again later.</p>}
          {prefError && <p className={styles.error} role="alert">{prefError}</p>}
          <div className={styles.toggleRow}>
            <span>Sign-in and account emails<small>Codes and security messages always arrive, even with guide emails off</small></span>
            <span className={styles.alwaysOn}>Always on</span>
          </div>
        </div>
      </div>
      <div className={styles.danger}>
        <span>Signed in as {email} · <button type="button" className={styles.linkButton} onClick={signOut} disabled={signingOut}>
          {signingOut ? "Signing out…" : "Sign out"}</button></span>
        <span>Want to leave? <button type="button" className={styles.deleteLink} onClick={() => { setError(""); confirmation.current?.showModal(); }}>Delete account</button></span>
      </div>
      {signOutError && <p className={styles.error} role="alert">{signOutError}</p>}
    </section>

    <dialog ref={confirmation} className={styles.confirmation} aria-labelledby="delete-account-title"
      aria-describedby="delete-account-description" onCancel={event => { if (deleting.current) event.preventDefault(); }}>
      <h2 id="delete-account-title">Delete your account?</h2>
      <p id="delete-account-description">This permanently deletes your member profile and signs you out on all devices.</p>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.confirmationActions}>
        <button type="button" autoFocus disabled={busy} onClick={() => confirmation.current?.close()}>Cancel</button>
        <button type="button" className={styles.deleteButton} disabled={busy} onClick={deleteAccount}>
          {busy ? "Deleting…" : "Permanently delete account"}
        </button>
      </div>
    </dialog>
  </>;
}
