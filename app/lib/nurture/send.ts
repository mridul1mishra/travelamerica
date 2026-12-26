import "server-only";
import { readFileSync } from "fs";
import path from "path";
import { createEmailLinkToken } from "../email-link-token";
import { unsubscribeHeaders, unsubscribeUrl } from "../unsubscribeToken";
import { tagEmailLinks } from "../email-click";
import { EMAIL_LOGO_URL } from "../email-brand";
import { parseDrafts, renderDraft, type Draft } from "./drafts";
import { type NurtureCity } from "./schedule";
import { emailClicksFor } from "../visit-log";
import { CITY_NOT_KNOWN, SERIES_VARIANT, leadCity, nextSeriesEmail } from "./welcome-series";

// The daily run (called from /api/drip): every member on the guide-email list gets the welcome series,
// emails 2 to 4 after the welcome email, in the plain or "a" version their clicks call for
// (app/lib/nurture/welcome-series.ts). The per-city series (O1, O2, city library emails, trip countdown)
// stopped on Dec 26, 2026; its drafts and schedule.ts are kept for reference only.

type Db = { query: (sql: string, values?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>>; rowCount?: number | null }> };
const BASE = "https://www.travelsamericas.com";
const MAX_PER_RUN = 100; // SMTP2GO free plan: 200 a day, shared with codes and welcome emails
/** Per city: name and path for {{city}}, its library file and its O1/O2 versions in onboarding.md. */
export const NURTURE_CITY: Record<NurtureCity, { name: string; path: string; library: string; o1: string; o2: string }> = {
  nyc: { name: "New York", path: "nyc", library: "library-nyc.md", o1: "NYC", o2: "New York" },
  la: { name: "Los Angeles", path: "la", library: "library-la.md", o1: "LA", o2: "Los Angeles" },
};


let seriesDrafts: Map<string, Draft> | null = null;
/** welcome-series.md, keyed "W2" for plain versions and "W2a|Los Angeles" for city versions. */
function welcomeSeriesDrafts(): Map<string, Draft> {
  if (seriesDrafts && process.env.NODE_ENV === "production") return seriesDrafts;
  const file = path.join(process.cwd(), "content", "emails", "nurturing", "welcome-series.md");
  seriesDrafts = new Map(parseDrafts(readFileSync(file, "utf8")).map((e) => [e.variant ? `${e.id}|${e.variant}` : e.id, e]));
  return seriesDrafts;
}

export async function runNurture(db: Db, now = new Date()): Promise<{ sent: number; errors: number; due: Record<string, number> }> {
  // Everyone who has had a welcome email (drip_step >= 2), whatever their city, including members who
  // joined before the series existed: they continue at email 2, never a second welcome email.
  const { rows: members } = await db.query(`
    SELECT u.id, u.email, u.name, u.guide_emails_source, u.guide_emails_consent_at,
           (SELECT t.city FROM member_trips t WHERE t.member_id = u.id AND t.source = 'stated'
             ORDER BY t.updated_at DESC LIMIT 1) AS stated_city
      FROM member_user u
     WHERE u.email_verified AND u.guide_emails_consent_at IS NOT NULL AND u.unsubscribed_at IS NULL AND u.drip_step >= 2`);
  if (!members.length) return { sent: 0, errors: 0, due: {} };
  const ids = members.map((m) => m.id as string);
  const { rows: sendRows } = await db.query(`SELECT member_id, email_id, sent_at FROM email_sends WHERE member_id = ANY($1)`, [ids]);
  const sends = new Map<string, Map<string, Date>>();
  for (const s of sendRows) {
    const m = sends.get(s.member_id as string) ?? new Map<string, Date>();
    m.set(s.email_id as string, new Date(s.sent_at as string));
    sends.set(s.member_id as string, m);
  }
  // Without click data everyone gets the plain versions, which is the safe default.
  const clicks = await emailClicksFor(ids).catch((err) => { console.error("[series] clicks unavailable:", err); return new Map(); });
  const drafts = welcomeSeriesDrafts();

  let sent = 0, errors = 0; const due: Record<string, number> = {};
  for (const r of members) {
    if (sent + errors >= MAX_PER_RUN) break;
    const id = r.id as string;
    const memberClicks = clicks.get(id) ?? [];
    const emailId = nextSeriesEmail({ welcomeAt: new Date(r.guide_emails_consent_at as string), sends: sends.get(id) ?? new Map(), clicks: memberClicks }, now);
    if (!emailId) continue;
    const city = emailId.endsWith("a") ? leadCity(r.stated_city as string | null, memberClicks, r.guide_emails_source as string | null) : null;
    const draft = emailId.endsWith("a") ? drafts.get(`${emailId}|${city ? SERIES_VARIANT[city] : CITY_NOT_KNOWN}`) : drafts.get(emailId);
    if (!draft) { console.error(`[series] no draft for ${emailId} (${city ?? "city not known"})`); errors++; continue; }
    due[emailId] = (due[emailId] ?? 0) + 1;

    // Claim first, so two overlapping runs can't both send it; released if sending fails.
    const claim = await db.query(`INSERT INTO email_sends (member_id, email_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [id, emailId]);
    if (!claim.rowCount) continue;
    try {
      const email = renderDraft(draft, {
        base: BASE, token: createEmailLinkToken(id, emailId),
        firstName: String(r.name ?? "").trim().split(/\s+/)[0] || "there",
        city: city ? { name: SERIES_VARIANT[city], path: city } : NURTURE_CITY.nyc,
        tripStart: null, anchoredT30: false, logoUrl: EMAIL_LOGO_URL,
        postalAddress: (process.env.POSTAL_ADDRESS ?? "").trim(),
        unsubscribeUrl: unsubscribeUrl(String(r.email)), manageUrl: `${BASE}/profile`,
      });
      // Links to site pages carry the member's click tag (app/lib/email-click.ts).
      if (await smtpSend(String(r.email), email.subject, tagEmailLinks(email.html, id, emailId), email.text)) { sent++; continue; }
      throw new Error("SMTP2GO did not accept the email");
    } catch (err) {
      console.error(`[series] ${emailId} to ${id} failed:`, err);
      await db.query(`DELETE FROM email_sends WHERE member_id = $1 AND email_id = $2`, [id, emailId]).catch(() => {});
      errors++;
    }
  }
  return { sent, errors, due };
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


/** What the member's sign-up box promised (a checklist or itinerary PDF), shown as a button in O0. */
export type PromisedPack = { label: string; url: string };

/**
 * The welcome email for every new member (O0 in onboarding.md, one version for all cities). It replaces the
 * old per-city "planning pack" welcome emails; the pack the sign-up box promised is kept as one extra button.
 * Recorded in email_sends as O0. Returns false if it couldn't be sent (the caller can fall back).
 */
export async function sendWelcomeO0(db: Db, member: { id: string; email: string; name?: string | null }, pack: PromisedPack | null): Promise<boolean> {
  const dir = path.join(process.cwd(), "content", "emails", "nurturing");
  const draft = parseDrafts(readFileSync(path.join(dir, "onboarding.md"), "utf8")).find((e) => e.id === "O0" && !e.variant);
  if (!draft) { console.error("[welcome] O0 draft not found"); return false; }
  const claim = await db.query(`INSERT INTO email_sends (member_id, email_id) VALUES ($1, 'O0') ON CONFLICT DO NOTHING`, [member.id]);
  if (!claim.rowCount) return true; // already sent
  try {
    const email = renderDraft(draft, {
      base: BASE, token: createEmailLinkToken(member.id, "O0"),
      firstName: String(member.name ?? "").trim().split(/\s+/)[0] || "there",
      city: NURTURE_CITY.nyc, tripStart: null, anchoredT30: false, logoUrl: EMAIL_LOGO_URL,
      postalAddress: (process.env.POSTAL_ADDRESS ?? "").trim(),
      unsubscribeUrl: unsubscribeUrl(member.email), manageUrl: `${BASE}/profile`,
    });
    let html = email.html, text = email.text;
    if (pack) {
      const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      const block = `<p style="margin:4px 0 14px;font-size:15px">You also asked for this: <a href="${esc(pack.url)}" style="color:#0f766e;font-weight:700">${esc(pack.label)}</a></p>\n`;
      const at = html.indexOf('<div style="margin:18px 0;padding:16px;border-radius:10px;background:#f0fdfa">');
      html = at >= 0 ? html.slice(0, at) + block + html.slice(at) : html.replace("</div>\n</div>", `${block}</div>\n</div>`);
      text = text.replace("\n\nUnsubscribe:", `\n\nYou also asked for this: ${pack.label}: ${pack.url}\n\nUnsubscribe:`);
    }
    if (await smtpSend(member.email, email.subject, tagEmailLinks(html, member.id, "O0"), text)) return true;
    throw new Error("SMTP2GO did not accept the email");
  } catch (err) {
    console.error(`[welcome] O0 to ${member.id} failed:`, err);
    await db.query(`DELETE FROM email_sends WHERE member_id = $1 AND email_id = 'O0'`, [member.id]).catch(() => {});
    return false;
  }
}
