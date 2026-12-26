// Which nurturing email a member is due today (lead nurturing plan, decision of Dec 25, 2026).
//   O1 on day 2 after the welcome, O2 on day 5, then the city's library emails 1 to 7 one a month
//   (NYC-1..NYC-7, LA-1..LA-7). With trip dates: email 2 at T-30, 4 at T-21, 5 at T-7, 7 at T-2 and
//   8 on day 1 of the trip, on time. At most one email a day. Only approved emails are sent, per city.
//   After the trip starts, no more planning emails. Which cities run at all: FOLLOW_UP_CITIES.

export type NurtureCity = "nyc" | "la";

/** Each city's library email prefix (content/emails/nurturing/library-*.md). */
export const CITY_PREFIX: Record<NurtureCity, string> = { nyc: "NYC", la: "LA" };

/** Emails the owner approved, per city (content/emails/nurturing/README.md). Only these are ever sent. */
export const APPROVED_EMAILS: Record<NurtureCity, ReadonlySet<string>> = {
  nyc: new Set(["O0", "O1", "O2", "NYC-1", "NYC-2", "NYC-3", "NYC-4", "NYC-5", "NYC-6", "NYC-7", "NYC-8"]),
  la: new Set(["O1", "O2", "LA-1", "LA-2", "LA-3", "LA-4", "LA-5", "LA-6", "LA-7", "LA-8"]), // approved Dec 26, 2026
};

const DAY = 86_400_000;
const libraryIds = (p: string, nums: number[]) => nums.map((n) => `${p}-${n}`);

/** The city's monthly order: library emails 1 to 7 (8 is the trip-day email, dates only). */
export function monthlyOrder(city: NurtureCity): string[] {
  return libraryIds(CITY_PREFIX[city], [1, 2, 3, 4, 5, 6, 7]);
}
/** Days before the trip start each trip-timed email is due (email 8: day 1 of the trip). */
export function tripAnchors(city: NurtureCity): Record<string, number> {
  const p = CITY_PREFIX[city];
  return { [`${p}-2`]: 30, [`${p}-4`]: 21, [`${p}-5`]: 7, [`${p}-7`]: 2 };
}
const tripDayEmail = (city: NurtureCity) => `${CITY_PREFIX[city]}-8`;

/** NYC's lists, kept for existing callers. */
export const MONTHLY_ORDER = monthlyOrder("nyc");
export const TRIP_ANCHORS = tripAnchors("nyc");

/** The old NYC drip (retired Dec 25, 2026) covered these topics: drip_step after it = emails received + 2. */
const OLD_DRIP_EQUIVALENT = ["NYC-2", "NYC-1", "NYC-7", "NYC-4"]; // where to stay, best time, airport, book ahead

export type NurtureMember = {
  city?: NurtureCity;                 // the member's city (default NYC)
  welcomeAt: Date;                    // when the welcome email went out (guide-email consent time)
  sends: Map<string, Date>;           // email ID -> sent time (email_sends)
  oldDripStep: number;                // member_user.drip_step (2 = welcome sent, old series not started)
  tripStart: Date | null;             // start of the member's trip to their city (UTC midnight), if known
};

/** Emails the member already had: their email_sends plus, for NYC, the topics the old drip covered. */
export function alreadySent(m: NurtureMember): Set<string> {
  const had = new Set(m.sends.keys());
  if ((m.city ?? "nyc") !== "nyc") return had; // the old drip was NYC only (others were set to step 6 after the welcome)
  const oldReceived = Math.max(0, Math.min(4, m.oldDripStep - 2));
  for (const id of OLD_DRIP_EQUIVALENT.slice(0, oldReceived)) had.add(id);
  return had;
}

export function nextEmail(m: NurtureMember, now: Date): string | null {
  const city = m.city ?? "nyc";
  const approved = APPROVED_EMAILS[city];
  const order = monthlyOrder(city);
  const anchors = tripAnchors(city);
  const had = alreadySent(m);
  const times = [...m.sends.values()].map((d) => d.getTime());
  const last = Math.max(m.welcomeAt.getTime(), ...times);
  if (now.getTime() - last < DAY - 60 * 60 * 1000) return null; // one a day (an hour's slack for the daily run)
  const ok = (id: string) => approved.has(id) && !had.has(id);

  // Onboarding.
  if (ok("O1")) return now.getTime() - m.welcomeAt.getTime() >= 2 * DAY - 60 * 60 * 1000 ? "O1" : null;
  if (!had.has("O1")) return null; // O1 not approved yet: wait for it
  if (ok("O2")) return now.getTime() - (m.sends.get("O1")?.getTime() ?? last) >= 3 * DAY - 60 * 60 * 1000 ? "O2" : null;
  if (!had.has("O2")) return null;

  // Trip-timed emails.
  if (m.tripStart) {
    const daysToTrip = Math.floor((m.tripStart.getTime() - startOfDay(now)) / DAY);
    const dayOne = tripDayEmail(city);
    if (daysToTrip <= 0) return daysToTrip >= -1 && ok(dayOne) ? dayOne : null; // day 1 only; then the trip is on/over
    // The most urgent anchor that has come due (e.g. 5 days out with nothing sent: safety, email 5).
    const due = Object.entries(anchors).filter(([id, d]) => daysToTrip <= d && ok(id)).sort((a, b) => a[1] - b[1]);
    if (due.length) return due[0][0];
  }

  // Monthly library emails (trip-timed ones still in order for members without dates).
  const next = order.find(ok);
  if (!next) return null;
  const lastLibrary = Math.max(m.sends.get("O2")?.getTime() ?? last, ...order.concat(tripDayEmail(city)).map((id) => m.sends.get(id)?.getTime() ?? 0));
  return now.getTime() - lastLibrary >= 30 * DAY - 60 * 60 * 1000 ? next : null;
}

const startOfDay = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
