import "server-only";
import { readFileSync } from "fs";
import path from "path";
import { createEmailLinkToken } from "../email-link-token";
import { unsubscribeHeaders, unsubscribeUrl } from "../unsubscribeToken";
import { tagEmailLinks } from "../email-click";
import { EMAIL_LOGO_URL } from "../email-brand";
import { checklistForSource, cityForSource, getsFollowUpEmails } from "../guide-source";
import { parseDrafts, renderDraft, type Draft } from "./drafts";
import { CITY_PREFIX, nextEmail, tripAnchors, type NurtureCity } from "./schedule";

// The daily nurturing run (called from /api/drip): for each member on the guide-email list whose city's
// series is live (FOLLOW_UP_CITIES), send the one email they are due (app/lib/nurture/schedule.ts),
// rendered from that city's approved drafts.

type Db = { query: (sql: string, values?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>>; rowCount?: number | null }> };
const BASE = "https://www.travelsamericas.com";
const MAX_PER_RUN = 100; // SMTP2GO free plan: 200 a day, shared with codes and welcome emails
/** Per city: name and path for {{city}}, its library file and its O1/O2 versions in onboarding.md. */
export const NURTURE_CITY: Record<NurtureCity, { name: string; path: string; library: string; o1: string; o2: string }> = {
  nyc: { name: "New York", path: "nyc", library: "library-nyc.md", o1: "NYC", o2: "New York" },
  la: { name: "Los Angeles", path: "la", library: "library-la.md", o1: "LA", o2: "Los Angeles" },
};

/** The nurturing city for a stored guide source, or null if that city has no series. */
export function nurtureCityForSource(source: string | null): NurtureCity | null {
  const city = checklistForSource(source) ?? cityForSource(source);
  return city === "nyc" || city === "la" ? city : null;
}

const drafts = new Map<NurtureCity, Map<string, Draft>>();
function cityDrafts(city: NurtureCity): Map<string, Draft> {
  const cached = drafts.get(city);
  if (cached && process.env.NODE_ENV === "production") return cached;
  const c = NURTURE_CITY[city];
  const dir = path.join(process.cwd(), "content", "emails", "nurturing");
  const all = ["onboarding.md", c.library].flatMap((f) => parseDrafts(readFileSync(path.join(dir, f), "utf8")));
  const pick = (id: string, variant = "") => all.find((e) => e.id === id && (e.variant || "") === variant);
  const map = new Map<string, Draft>();
  const o1 = pick("O1", c.o1); const o2 = pick("O2", c.o2);
  if (o1) map.set("O1", o1);
  if (o2) map.set("O2", o2);
  const library = new RegExp(`^${CITY_PREFIX[city]}-\\d$`);
  for (const e of all) if (library.test(e.id) && !e.variant) map.set(e.id, e);
  drafts.set(city, map);
  return map;
}

async function smtpSend(to: string, subject: string, html: string, text: string): Promise<boolean> {
  // Standard unsubscribe headers: mail apps show their own Unsubscribe button (one-click, RFC 8058).
  const apiKey = process.env.SMTP2GO_API_KEY; const fromEmail = process.env.SMTP2GO_FROM_EMAIL;
  const fromName = process.env.SMTP2GO_FROM_NAME ?? "Travels Americas";
  if (!apiKey || !fromEmail) return false;
  const res = await fetch("https://api.smtp2go.com/v3/email/send", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: apiKey, to: [to], sender: `${fromName} <${fromEmail}>`, subject, html_body: html, text_body: text, custom_headers: unsubscribeHeaders(to) }),
  });
  const data = await res.json().catch(() => null) as { data?: { succeeded?: number; failed?: number } } | null;
  return res.ok && data?.data?.succeeded === 1 && data?.data?.failed === 0;
}

const shortDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export async function runNurture(db: Db, now = new Date()): Promise<{ sent: number; errors: number; due: Record<string, number> }> {
  const { rows } = await db.query(`
    SELECT u.id, u.email, u.name, u.drip_step, u.guide_emails_source, u.guide_emails_consent_at,
           (SELECT json_object_agg(x.city, x.trip_start) FROM (
              SELECT DISTINCT ON (t.city) t.city, t.trip_start FROM member_trips t
               WHERE t.member_id = u.id AND t.source = 'stated' AND t.trip_start IS NOT NULL
               ORDER BY t.city, t.updated_at DESC) x) AS trips
      FROM member_user u
     WHERE u.email_verified AND u.guide_emails_consent_at IS NOT NULL AND u.unsubscribed_at IS NULL AND u.drip_step >= 2`);
  const members = rows.filter((r) => getsFollowUpEmails(r.guide_emails_source as string | null));
  if (!members.length) return { sent: 0, errors: 0, due: {} };
  const { rows: sendRows } = await db.query(`SELECT member_id, email_id, sent_at FROM email_sends WHERE member_id = ANY($1)`, [members.map((m) => m.id)]);
  const sends = new Map<string, Map<string, Date>>();
  for (const s of sendRows) {
    const m = sends.get(s.member_id as string) ?? new Map<string, Date>();
    m.set(s.email_id as string, new Date(s.sent_at as string));
    sends.set(s.member_id as string, m);
  }

  let sent = 0, errors = 0; const due: Record<string, number> = {};
  for (const r of members) {
    if (sent + errors >= MAX_PER_RUN) break;
    const id = r.id as string;
    const city = nurtureCityForSource(r.guide_emails_source as string | null);
    if (!city) continue;
    const trips = (r.trips ?? {}) as Record<string, string | null>;
    const tripStart = trips[city] ? new Date(`${String(trips[city]).slice(0, 10)}T00:00:00Z`) : null;
    const emailId = nextEmail({
      city, welcomeAt: new Date(r.guide_emails_consent_at as string), sends: sends.get(id) ?? new Map(),
      oldDripStep: Number(r.drip_step), tripStart,
    }, now);
    if (!emailId) continue;
    const draft = cityDrafts(city).get(emailId);
    if (!draft) { console.error(`[nurture] no draft for ${emailId}`); errors++; continue; }
    due[emailId] = (due[emailId] ?? 0) + 1;

    // Claim first, so two overlapping runs can't both send it; released if sending fails.
    const claim = await db.query(`INSERT INTO email_sends (member_id, email_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [id, emailId]);
    if (!claim.rowCount) continue;
    try {
      const token = createEmailLinkToken(id, emailId);
      const daysToTrip = tripStart ? Math.round((tripStart.getTime() - now.getTime()) / 86_400_000) : null;
      const email = renderDraft(draft, {
        base: BASE, token,
        firstName: String(r.name ?? "").trim().split(/\s+/)[0] || "there",
        city: NURTURE_CITY[city],
        tripStart: tripStart && daysToTrip !== null && daysToTrip >= 0 ? shortDate(tripStart) : null,
        anchoredT30: emailId === `${CITY_PREFIX[city]}-2` && daysToTrip !== null && daysToTrip >= 0
          && daysToTrip <= tripAnchors(city)[`${CITY_PREFIX[city]}-2`],
        logoUrl: EMAIL_LOGO_URL,
        postalAddress: (process.env.POSTAL_ADDRESS ?? "").trim(),
        unsubscribeUrl: unsubscribeUrl(String(r.email)),
        manageUrl: `${BASE}/profile`,
      });
      // Links to site pages carry the member's click tag (app/lib/email-click.ts).
      if (await smtpSend(String(r.email), email.subject, tagEmailLinks(email.html, id, emailId), email.text)) { sent++; continue; }
      throw new Error("SMTP2GO did not accept the email");
    } catch (err) {
      console.error(`[nurture] ${emailId} to ${id} failed:`, err);
      await db.query(`DELETE FROM email_sends WHERE member_id = $1 AND email_id = $2`, [id, emailId]).catch(() => {});
      errors++;
    }
  }
  return { sent, errors, due };
}
