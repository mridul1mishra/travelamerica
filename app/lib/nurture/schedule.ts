// Which nurturing email a member is due today (lead nurturing plan, decision of Dec 25, 2026). NYC only for now.
//   O1 on day 2 after the welcome, O2 on day 5, then NYC-1 to NYC-7 one a month.
//   With trip dates: NYC-2 at T-30, NYC-4 at T-21, NYC-5 at T-7, NYC-7 at T-2 and NYC-8 on day 1, on time.
//   At most one email a day. Only approved emails are sent. After the trip starts, no more planning emails.

/** Emails the owner approved (content/emails/nurturing/README.md). Only these are ever sent. */
export const APPROVED_EMAILS = new Set(["O0", "O1", "O2", "NYC-1", "NYC-2", "NYC-3", "NYC-4", "NYC-5", "NYC-6", "NYC-7", "NYC-8"]);

const DAY = 86_400_000;
export const MONTHLY_ORDER = ["NYC-1", "NYC-2", "NYC-3", "NYC-4", "NYC-5", "NYC-6", "NYC-7"];
/** Days before the trip start each trip-timed email is due (NYC-8: day 1 of the trip). */
export const TRIP_ANCHORS: Record<string, number> = { "NYC-2": 30, "NYC-4": 21, "NYC-5": 7, "NYC-7": 2 };

/** The old NYC drip (retired Dec 25, 2026) covered these topics: drip_step after it = emails received + 2. */
const OLD_DRIP_EQUIVALENT = ["NYC-2", "NYC-1", "NYC-7", "NYC-4"]; // where to stay, best time, airport, book ahead

export type NurtureMember = {
  welcomeAt: Date;                    // when the welcome email went out (guide-email consent time)
  sends: Map<string, Date>;           // email ID -> sent time (email_sends)
  oldDripStep: number;                // member_user.drip_step (2 = welcome sent, old series not started)
  tripStart: Date | null;             // start of the member's NYC trip (UTC midnight), if known
};

/** Emails the member already had: their email_sends plus the topics the old drip covered. */
export function alreadySent(m: NurtureMember): Set<string> {
  const had = new Set(m.sends.keys());
  const oldReceived = Math.max(0, Math.min(4, m.oldDripStep - 2));
  for (const id of OLD_DRIP_EQUIVALENT.slice(0, oldReceived)) had.add(id);
  return had;
}

export function nextEmail(m: NurtureMember, now: Date): string | null {
  const had = alreadySent(m);
  const times = [...m.sends.values()].map((d) => d.getTime());
  const last = Math.max(m.welcomeAt.getTime(), ...times);
  if (now.getTime() - last < DAY - 60 * 60 * 1000) return null; // one a day (an hour's slack for the daily run)
  const ok = (id: string) => APPROVED_EMAILS.has(id) && !had.has(id);

  // Onboarding.
  if (ok("O1")) return now.getTime() - m.welcomeAt.getTime() >= 2 * DAY - 60 * 60 * 1000 ? "O1" : null;
  if (!had.has("O1")) return null; // O1 not approved yet: wait for it
  if (ok("O2")) return now.getTime() - (m.sends.get("O1")?.getTime() ?? last) >= 3 * DAY - 60 * 60 * 1000 ? "O2" : null;
  if (!had.has("O2")) return null;

  // Trip-timed emails.
  if (m.tripStart) {
    const daysToTrip = Math.floor((m.tripStart.getTime() - startOfDay(now)) / DAY);
    if (daysToTrip <= 0) return daysToTrip >= -1 && ok("NYC-8") ? "NYC-8" : null; // day 1 only; then the trip is on/over
    // The most urgent anchor that has come due (e.g. 5 days out with nothing sent: safety, NYC-5).
    const due = Object.entries(TRIP_ANCHORS).filter(([id, d]) => daysToTrip <= d && ok(id)).sort((a, b) => a[1] - b[1]);
    if (due.length) return due[0][0];
  }

  // Monthly library emails (trip-timed ones still in order for members without dates).
  const next = MONTHLY_ORDER.find(ok);
  if (!next) return null;
  const lastLibrary = Math.max(m.sends.get("O2")?.getTime() ?? last, ...MONTHLY_ORDER.concat("NYC-8").map((id) => m.sends.get(id)?.getTime() ?? 0));
  return now.getTime() - lastLibrary >= 30 * DAY - 60 * 60 * 1000 ? next : null;
}

const startOfDay = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
