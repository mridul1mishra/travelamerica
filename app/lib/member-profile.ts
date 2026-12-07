import "server-only";
import { Pool } from "pg";
import { checklistForSource, cityForSource } from "./guide-source";
import { cleanAnswer, cleanTripDates, type ProfileAnswers } from "./profile-sections";

// Member home data: the member's details, email state and profile answers, and saving answers.
// Trips live in member_trips (the current trip is the member's latest "stated" row); other answers
// are columns on member_user (scripts/member-profile-schema.sql).

const globalDb = globalThis as typeof globalThis & { memberProfilePool?: Pool };
function db(): Pool {
  return globalDb.memberProfilePool ??= new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 2 });
}

export type MemberHome = {
  id: string; name: string; email: string; phone: string | null; memberSince: string | null;
  guideEmails: boolean; requestedCity: string | null; requestedGuide: string | null; answers: ProfileAnswers;
};

const iso = (d: unknown) => (d instanceof Date ? d.toISOString() : typeof d === "string" ? d : undefined);
const day = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : typeof d === "string" ? d.slice(0, 10) : undefined);

export async function loadMemberHome(memberId: string): Promise<MemberHome | null> {
  const { rows } = await db().query(
    `SELECT u.id, u.name, u.email, u.phone, u.created_at, u.guide_emails_source, u.guide_emails_consent_at, u.unsubscribed_at,
            u.party_type, u.budget_band, u.interests, u.travel_concern, u.home_city, u.trip_undecided_at,
            t.city, t.timing, t.trip_start, t.trip_end, t.updated_at AS trip_updated_at
       FROM member_user u
       LEFT JOIN LATERAL (SELECT * FROM member_trips WHERE member_id = u.id AND source = 'stated' ORDER BY updated_at DESC LIMIT 1) t ON TRUE
      WHERE u.id = $1`, [memberId]);
  const r = rows[0];
  if (!r) return null;
  // The newer of "a city" and "not sure yet" is the current trip answer.
  const undecided = r.trip_undecided_at && (!r.trip_updated_at || r.trip_undecided_at > r.trip_updated_at);
  const answers: ProfileAnswers = {
    ...(undecided ? { destination: "not-sure", tripUpdatedAt: iso(r.trip_undecided_at) }
      : r.city ? { destination: r.city, timing: r.timing ?? undefined, tripStart: day(r.trip_start), tripEnd: day(r.trip_end), tripUpdatedAt: iso(r.trip_updated_at) } : {}),
    party: r.party_type ?? undefined, budget: r.budget_band ?? undefined, interests: r.interests ?? undefined,
    concern: r.travel_concern ?? undefined, homeCity: r.home_city ?? undefined,
  };
  const source: string | null = r.guide_emails_source;
  return {
    id: r.id, name: r.name ?? "", email: r.email, phone: r.phone ?? null, memberSince: iso(r.created_at) ?? null,
    guideEmails: !!r.guide_emails_consent_at && !r.unsubscribed_at,
    // "register" means they signed up without a guide box, so no guide was requested.
    requestedCity: source && source !== "register" ? cityForSource(source) : null,
    // A checklist box sent the safety checklist, not an itinerary (member-guides.ts IDs).
    requestedGuide: source && checklistForSource(source) ? `safety-checklist-${checklistForSource(source)}` : null,
    answers,
  };
}

const COLUMN: Record<string, string> = { party: "party_type", budget: "budget_band", interests: "interests", concern: "travel_concern", homeCity: "home_city" };

/** Saves one answer. Returns false when the answer isn't allowed. */
export async function saveProfileAnswer(memberId: string, questionId: string, value: unknown, extra?: { start?: unknown; end?: unknown }): Promise<boolean> {
  const clean = cleanAnswer(questionId, value);
  if (clean === null) return false;
  const q = db();
  if (questionId === "destination") {
    if (clean === "not-sure") {
      await q.query(`UPDATE member_user SET trip_undecided_at = NOW(), profile_updated_at = NOW() WHERE id = $1`, [memberId]);
      return true;
    }
    // The trip card only shows while the trip answer is missing or out of date, so a destination
    // answer always starts the trip afresh: same city reuses the row with its timing cleared
    // (old timing would describe the old trip), a new city gets a new row.
    const { rows } = await q.query(`SELECT id, city FROM member_trips WHERE member_id = $1 AND source = 'stated' ORDER BY updated_at DESC LIMIT 1`, [memberId]);
    if (rows[0]?.city === clean) await q.query(`UPDATE member_trips SET timing = NULL, trip_start = NULL, trip_end = NULL, updated_at = NOW() WHERE id = $1`, [rows[0].id]);
    else await q.query(`INSERT INTO member_trips (member_id, city, source) VALUES ($1, $2, 'stated')`, [memberId, clean]);
    await q.query(`UPDATE member_user SET trip_undecided_at = NULL, profile_updated_at = NOW() WHERE id = $1`, [memberId]);
    return true;
  }
  if (questionId === "timing") {
    const dates = clean === "exact" ? cleanTripDates(extra?.start, extra?.end) : null;
    if (clean === "exact" && !dates) return false;
    const { rowCount } = await q.query(
      `UPDATE member_trips SET timing = $2, trip_start = $3, trip_end = $4, updated_at = NOW()
        WHERE id = (SELECT id FROM member_trips WHERE member_id = $1 AND source = 'stated' ORDER BY updated_at DESC LIMIT 1)`,
      [memberId, clean, dates?.start ?? null, dates?.end ?? null]);
    return (rowCount ?? 0) > 0; // timing needs a trip city first
  }
  const column = COLUMN[questionId];
  if (!column) return false;
  await q.query(`UPDATE member_user SET ${column} = $2, profile_updated_at = NOW() WHERE id = $1`, [memberId, clean]);
  return true;
}

/** Guide emails on (re-consent, recorded with time and IP) or off (unsubscribe). */
export async function setGuideEmails(memberId: string, on: boolean, ip: string | null): Promise<void> {
  if (on) {
    await db().query(
      `UPDATE member_user SET unsubscribed_at = NULL,
         guide_emails_consent_at = CASE WHEN guide_emails_consent_at IS NULL OR unsubscribed_at IS NOT NULL THEN NOW() ELSE guide_emails_consent_at END,
         guide_emails_consent_ip = CASE WHEN guide_emails_consent_at IS NULL OR unsubscribed_at IS NOT NULL THEN $2 ELSE guide_emails_consent_ip END,
         guide_emails_source = COALESCE(guide_emails_source, 'profile'), updated_at = NOW()
       WHERE id = $1`, [memberId, ip]);
  } else {
    await db().query(`UPDATE member_user SET unsubscribed_at = NOW(), updated_at = NOW() WHERE id = $1 AND unsubscribed_at IS NULL`, [memberId]);
  }
}
