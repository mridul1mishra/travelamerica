// Lead scoring and journey stages (decision of Dec 26, 2026). Pure functions, safe to import anywhere.
//
// Engagement score: what a member has done, with old clicks counting less.
//   +2 for each email click (+4 if it lands on a hotel, tickets or where-to-stay page), halving every 60 days
//   +3 for each profile answer (who's going, budget, interests, main concern) and +3 for picking a city
//   +5 for giving trip dates
//   -2 for each full month without a click (never below 0)
// Journey stage: where a member is in planning, from their trip dates first, then their clicks.
// What a member tells us (city, dates) always beats what we guess from clicks.

import type { EmailClick } from "./welcome-series";

const DAY = 86_400_000;
export const CLICK_HALF_LIFE_DAYS = 60;
const BOOKING_PAGE = /^\/destination\/(?:nyc|la|orlando|lasvegas)\/(?:hotel|tours-and-tickets|best-areas-to-stay|bookings?)(?:\/|$)/;
const CITY_PAGE = /^\/destination\/(?:nyc|la|orlando|lasvegas)(?:\/|$)/;

export const JOURNEY_STAGES = ["Dreaming", "Choosing", "Planning", "Booking", "Leaving soon", "On trip", "Back home", "Cooling off"] as const;
export type JourneyStage = (typeof JOURNEY_STAGES)[number];

export type JourneyMember = {
  joinedAt: Date;               // guide-email consent (welcome email) time
  clicks: EmailClick[];
  statedCity: string | null;    // the city they picked (not "not-sure")
  answers: number;              // how many of: who's going, budget, interests, main concern
  tripStart: Date | null;       // stated trip dates (UTC midnight)
  tripEnd: Date | null;
  leadCity: string | null;      // stated city, else most-clicked city, else sign-up city
};

export const isBookingPage = (page: string) => BOOKING_PAGE.test(page);

export function engagementScore(m: JourneyMember, now: Date): number {
  const t = now.getTime();
  let score = 0;
  for (const c of m.clicks) {
    const age = Math.max(0, (t - c.at.getTime()) / DAY);
    score += (isBookingPage(c.page) ? 4 : 2) * 0.5 ** (age / CLICK_HALF_LIFE_DAYS);
  }
  score += 3 * m.answers + (m.statedCity ? 3 : 0) + (m.tripStart ? 5 : 0);
  const lastActive = Math.max(m.joinedAt.getTime(), ...m.clicks.map((c) => c.at.getTime()));
  score -= 2 * Math.floor((t - lastActive) / (30 * DAY));
  return Math.max(0, Math.round(score));
}

export function journeyStage(m: JourneyMember, now: Date): JourneyStage {
  const t = now.getTime();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (m.tripStart) {
    const start = m.tripStart.getTime();
    const end = (m.tripEnd ?? new Date(start + 6 * DAY)).getTime(); // no end date: assume a week
    const daysToTrip = Math.round((start - today) / DAY);
    if (today >= start && today <= end) return "On trip";
    if (daysToTrip > 0 && daysToTrip < 7) return "Leaving soon";
    if (daysToTrip >= 7 && daysToTrip <= 30) return "Booking";
    if (today > end && today - end <= 60 * DAY) return "Back home";
    if (daysToTrip > 30) return "Planning";
  }
  const lastClick = Math.max(0, ...m.clicks.map((c) => c.at.getTime()));
  if (t - m.joinedAt.getTime() >= 180 * DAY && t - lastClick >= 180 * DAY) return "Cooling off";
  if (m.clicks.filter((c) => isBookingPage(c.page) && t - c.at.getTime() <= 30 * DAY).length >= 2) return "Booking";
  const cityKnown = !!m.statedCity || m.clicks.some((c) => CITY_PAGE.test(c.page));
  if (cityKnown && engagementScore(m, now) >= 10) return "Planning";
  // A sign-up page's city alone is our guess, not the member's interest: still Dreaming.
  return cityKnown ? "Choosing" : "Dreaming";
}
