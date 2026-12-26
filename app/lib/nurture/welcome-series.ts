// The welcome series (decision of Dec 26, 2026; drafts in content/emails/nurturing/welcome-series.md).
// After the welcome email (O0, or the old per-city welcome for members who joined earlier), every member
// gets emails 2, 3 and 4: W2 two days after the welcome, W3 three days after W2, W4 four days after W3.
// Each comes in two versions: the plain one (W2) if the member didn't click the email before it, and the
// "a" one (W2a) if they did. Opens are never used. The "a" versions lead with the member's city.
// Replaces the per-city series (O1, O2, NYC-1..8, LA-1..8 and the trip countdown in schedule.ts).
// Safe to import anywhere (no server-only code), so the unit tests can run it.

import { checklistForSource, cityForSource, type ItineraryCity } from "../guide-source";

const DAY = 86_400_000;
const SLACK = 60 * 60 * 1000;      // the daily run's hour of slack
/** Clicks this soon after a send are mail scanners checking links, not the member. */
export const SCANNER_WINDOW_MS = 2 * 60 * 1000;

export const SERIES_STEPS = [
  { id: "W2", days: 2 }, // days after the welcome email
  { id: "W3", days: 3 }, // days after email 2
  { id: "W4", days: 4 }, // days after email 3
] as const;

export type EmailClick = { email: string; page: string; at: Date };
export type SeriesMember = {
  welcomeAt: Date;              // when the welcome email went out (guide-email consent time)
  sends: Map<string, Date>;     // email_sends: email ID -> sent time
  clicks: EmailClick[];         // the member's email clicks (app/lib/visit-log.ts)
};

const sentOf = (sends: Map<string, Date>, id: string) => sends.get(id) ?? sends.get(`${id}a`);

/** The series email due today ("W3a", "W2"...), or null. At most one email a day. */
export function nextSeriesEmail(m: SeriesMember, now: Date): string | null {
  const t = now.getTime();
  if ([...m.sends.values()].some((d) => t - d.getTime() < DAY - SLACK)) return null;
  for (let i = 0; i < SERIES_STEPS.length; i++) {
    const step = SERIES_STEPS[i];
    if (sentOf(m.sends, step.id)) continue;
    const prev = i === 0 ? null : SERIES_STEPS[i - 1].id;
    const ref = prev ? sentOf(m.sends, prev)! : (m.sends.get("O0") ?? m.welcomeAt);
    if (t - ref.getTime() < step.days * DAY - SLACK) return null;
    // Email 2: any click on any of our emails since the welcome. Emails 3 and 4: a click on the email before.
    const clicked = m.clicks.some((c) => (!prev || c.email === prev || c.email === `${prev}a`)
      && c.at.getTime() - ref.getTime() >= SCANNER_WINDOW_MS);
    return clicked ? `${step.id}a` : step.id;
  }
  return null;
}

const CITY_PAGE = /^\/destination\/(nyc|la|orlando|lasvegas)(?:\/([^/?#]*))?/;
const BOOKING_PAGES = new Set(["hotel", "tours-and-tickets", "best-areas-to-stay", "booking", "bookings"]);

/**
 * The city an "a" email leads with: the city the member told us, else the city whose pages they click
 * most (2 points a click, 4 for hotel, ticket and where-to-stay pages), else their sign-up box's city.
 * null = not known ("City not known" version).
 */
export function leadCity(statedCity: string | null, clicks: EmailClick[], source: string | null): ItineraryCity | null {
  const cities: ItineraryCity[] = ["nyc", "la", "orlando", "lasvegas"];
  if (statedCity && (cities as string[]).includes(statedCity)) return statedCity as ItineraryCity;
  const score = new Map<ItineraryCity, number>();
  for (const c of clicks) {
    const m = CITY_PAGE.exec(c.page);
    if (!m) continue;
    const city = m[1] as ItineraryCity;
    score.set(city, (score.get(city) ?? 0) + (BOOKING_PAGES.has(m[2] ?? "") ? 4 : 2));
  }
  const best = [...score.entries()].sort((a, b) => b[1] - a[1])[0];
  if (best) return best[0];
  const s = (source ?? "").trim().toLowerCase();
  if (!s || s === "register" || s === "profile") return null; // no city box: not known
  return checklistForSource(s) ?? cityForSource(s);
}

/** The draft version (### heading in welcome-series.md) for an "a" email. */
export const SERIES_VARIANT: Record<ItineraryCity, string> = {
  nyc: "New York", la: "Los Angeles", orlando: "Orlando", lasvegas: "Las Vegas",
};
export const CITY_NOT_KNOWN = "City not known";
