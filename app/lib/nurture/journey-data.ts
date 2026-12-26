import "server-only";
import { Pool } from "pg";
import { emailClicksFor } from "../visit-log";
import { leadCity, type EmailClick } from "./welcome-series";
import { engagementScore, journeyStage, type JourneyStage } from "./journey";

// Every member on the guide-email list with their engagement score, journey stage and lead city
// (app/lib/nurture/journey.ts), for the admin journey page. Computed on demand from member_user,
// member_trips and the remembered email clicks; nothing is stored.

const globalDb = globalThis as typeof globalThis & { journeyPool?: Pool };
const db = () => globalDb.journeyPool ??= new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 2 });
const DAY = 86_400_000;
const utcDay = (d: unknown) => (d ? new Date(`${(d instanceof Date ? d.toISOString() : String(d)).slice(0, 10)}T00:00:00Z`) : null);

export type JourneyRow = {
  id: string; email: string; joinedAt: Date; stage: JourneyStage; score: number; leadCity: string | null;
  clicks90: number; lastClick: Date | null; tripStart: Date | null; tripEnd: Date | null;
};

export async function loadJourney(now = new Date()): Promise<{ rows: JourneyRow[]; unsubscribed: number; clicksAvailable: boolean }> {
  const { rows } = await db().query(`
    SELECT u.id, u.email, u.guide_emails_source, u.guide_emails_consent_at, u.unsubscribed_at,
           u.party_type, u.budget_band, u.interests, u.travel_concern, u.trip_undecided_at,
           t.city, t.trip_start, t.trip_end, t.updated_at AS trip_updated_at
      FROM member_user u
      LEFT JOIN LATERAL (SELECT city, trip_start, trip_end, updated_at FROM member_trips
                          WHERE member_id = u.id AND source = 'stated' ORDER BY updated_at DESC LIMIT 1) t ON TRUE
     WHERE u.email_verified AND u.guide_emails_consent_at IS NOT NULL`);
  const active = rows.filter((r) => !r.unsubscribed_at);
  let clicksAvailable = true;
  const clicks = await emailClicksFor(active.map((r) => r.id as string))
    .catch((err) => { console.error("[journey] clicks unavailable:", err); clicksAvailable = false; return new Map<string, EmailClick[]>(); });

  const out = active.map((r): JourneyRow => {
    const undecided = !!r.trip_undecided_at && (!r.trip_updated_at || r.trip_undecided_at > r.trip_updated_at);
    const statedCity = !undecided && r.city ? String(r.city) : null;
    const memberClicks = clicks.get(r.id as string) ?? [];
    const interests = Array.isArray(r.interests) ? r.interests.length : 0;
    const member = {
      joinedAt: new Date(r.guide_emails_consent_at as string), clicks: memberClicks, statedCity,
      answers: [r.party_type, r.budget_band, interests ? "yes" : null, r.travel_concern].filter(Boolean).length,
      tripStart: undecided ? null : utcDay(r.trip_start), tripEnd: undecided ? null : utcDay(r.trip_end),
      leadCity: leadCity(statedCity, memberClicks, r.guide_emails_source as string | null),
    };
    const times = memberClicks.map((c) => c.at.getTime());
    return {
      id: r.id as string, email: String(r.email), joinedAt: member.joinedAt,
      stage: journeyStage(member, now), score: engagementScore(member, now), leadCity: member.leadCity,
      clicks90: times.filter((x) => now.getTime() - x <= 90 * DAY).length,
      lastClick: times.length ? new Date(Math.max(...times)) : null,
      tripStart: member.tripStart, tripEnd: member.tripEnd,
    };
  });
  return { rows: out.sort((a, b) => b.score - a.score), unsubscribed: rows.length - active.length, clicksAvailable };
}
