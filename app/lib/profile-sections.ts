// Member profile, asked one section at a time on the member home (/profile).
// Safe to import in the browser and on the server: config and pure rules only.
//
// To add a section later: add an entry to PROFILE_SECTIONS with a priority (lower = asked first)
// and questions whose answers have a home in member-profile.ts. It joins the queue for every
// member, the overall % dips, and members are asked only the new questions.

export type ProfileAnswers = {
  destination?: string;          // a city id, or "not-sure"
  timing?: string;               // next-month | 2-3-months | later-this-year | exact
  tripStart?: string;            // YYYY-MM-DD, with timing "exact"
  tripEnd?: string;
  tripUpdatedAt?: string;        // ISO time the trip answer was saved
  party?: string;
  budget?: string;
  interests?: string[];
  concern?: string;
  homeCity?: string;
};

export type Choice = { value: string; label: string };
export type ProfileQuestion = {
  id: "destination" | "timing" | "party" | "budget" | "interests" | "concern" | "homeCity";
  question: string;
  unlock: string;
  kind: "single" | "multi" | "text";
  choices?: Choice[];
  maxChoices?: number;
};
export type ProfileSection = { id: string; title: string; priority: number; isNew?: boolean; questions: ProfileQuestion[] };

export const TRIP_CITIES: Choice[] = [
  { value: "nyc", label: "New York City" }, { value: "la", label: "Los Angeles" },
  { value: "orlando", label: "Orlando" }, { value: "lasvegas", label: "Las Vegas" },
];

export const PROFILE_SECTIONS: ProfileSection[] = ([
  { id: "trip", title: "Your next trip", priority: 1, questions: [
    { id: "destination", question: "Where are you going next?", unlock: "Unlocks: the right city's guide and hotel picks first", kind: "single",
      choices: [...TRIP_CITIES, { value: "not-sure", label: "Not sure yet" }] },
    { id: "timing", question: "When are you travelling?", unlock: "Unlocks: prices for your dates and a reminder a week before you go", kind: "single",
      choices: [{ value: "next-month", label: "Next month" }, { value: "2-3-months", label: "In 2–3 months" },
        { value: "later-this-year", label: "Later this year" }, { value: "exact", label: "I have exact dates" }] },
  ] },
  { id: "style", title: "Travel style", priority: 2, questions: [
    { id: "party", question: "Who's travelling?", unlock: "Unlocks: solo safety tips, or picks for couples, families and groups", kind: "single",
      choices: [{ value: "solo", label: "Just me" }, { value: "couple", label: "Couple" }, { value: "family", label: "Family" }, { value: "group", label: "Group of friends" }] },
    { id: "budget", question: "What's your nightly hotel budget?", unlock: "Unlocks: hotel picks in your price range", kind: "single",
      choices: [{ value: "under-150", label: "Under $150" }, { value: "150-250", label: "$150–250" }, { value: "250-400", label: "$250–400" }, { value: "400-plus", label: "$400+" }] },
  ] },
  { id: "interests", title: "Interests", priority: 3, questions: [
    { id: "interests", question: "What do you love doing on a trip? Pick up to 3.", unlock: "Unlocks: day plans built around what you enjoy", kind: "multi", maxChoices: 3,
      choices: [{ value: "food", label: "Food" }, { value: "museums", label: "Museums" }, { value: "nightlife", label: "Nightlife" }, { value: "shows", label: "Shows" },
        { value: "outdoors", label: "Outdoors" }, { value: "shopping", label: "Shopping" }, { value: "theme-parks", label: "Theme parks" }] },
  ] },
  { id: "concerns", title: "Travel concerns", priority: 4, questions: [
    { id: "concern", question: "Anything you want extra help with?", unlock: "Unlocks: safety tips matched to your concerns", kind: "single",
      choices: [{ value: "night", label: "Getting around at night" }, { value: "transit", label: "Public transport" }, { value: "areas", label: "Choosing a safe area" },
        { value: "scams", label: "Scams" }, { value: "none", label: "None really" }] },
  ] },
  { id: "about", title: "About you", priority: 5, questions: [
    { id: "homeCity", question: "Where do you live?", unlock: "Unlocks: getting-there tips from your home city", kind: "text" },
  ] },
] satisfies ProfileSection[]).sort((a, b) => a.priority - b.priority);

const DAY = 86_400_000;
/** A rough-timing trip answer goes out of date this long after it was given. */
const TIMING_LIFETIME_DAYS: Record<string, number> = { "next-month": 62, "2-3-months": 100 };
/** "Not sure yet" is asked again after this long. */
const UNDECIDED_DAYS = 60;

/** True when the trip answer is out of date (the trip should be over), so "Your next trip" is asked again. */
export function tripIsStale(a: ProfileAnswers, now = Date.now()): boolean {
  if (!a.destination || !a.tripUpdatedAt) return false;
  const saved = Date.parse(a.tripUpdatedAt);
  if (Number.isNaN(saved)) return false;
  if (a.destination === "not-sure") return now - saved > UNDECIDED_DAYS * DAY;
  if (a.timing === "exact" && a.tripEnd) return now > Date.parse(`${a.tripEnd}T23:59:59Z`);
  if (a.timing === "later-this-year") return new Date(now).getUTCFullYear() > new Date(saved).getUTCFullYear();
  const days = a.timing ? TIMING_LIFETIME_DAYS[a.timing] : undefined;
  return days !== undefined && now - saved > days * DAY;
}

/** The answers as they count today: an out-of-date trip counts as unanswered. */
export function effectiveAnswers(a: ProfileAnswers, now = Date.now()): ProfileAnswers {
  if (!tripIsStale(a, now)) return a;
  const { destination: _d, timing: _t, tripStart: _s, tripEnd: _e, ...rest } = a;
  void _d; void _t; void _s; void _e;
  return rest;
}

export function isAnswered(q: ProfileQuestion, a: ProfileAnswers): boolean {
  if (q.id === "timing") return a.destination === "not-sure" || (!!a.timing && (a.timing !== "exact" || !!a.tripStart));
  if (q.id === "interests") return !!a.interests?.length;
  const v = a[q.id];
  return typeof v === "string" && v.trim().length > 0;
}

export const sectionDone = (s: ProfileSection, a: ProfileAnswers) => s.questions.every((q) => isAnswered(q, a));

/** The one section to show: the highest-priority section not yet complete (null when all are done). */
export function currentSection(a: ProfileAnswers, now = Date.now()): ProfileSection | null {
  const eff = effectiveAnswers(a, now);
  return PROFILE_SECTIONS.find((s) => !sectionDone(s, eff)) ?? null;
}

/** Overall completeness, 0-100: answered questions across all sections. */
export function profilePercent(a: ProfileAnswers, now = Date.now()): number {
  const eff = effectiveAnswers(a, now);
  const qs = PROFILE_SECTIONS.flatMap((s) => s.questions);
  return Math.round((qs.filter((q) => isAnswered(q, eff)).length / qs.length) * 100);
}

/** Checks one answer against the config. Returns the cleaned value, or null if it isn't allowed. */
export function cleanAnswer(questionId: string, value: unknown): string | string[] | null {
  const q = PROFILE_SECTIONS.flatMap((s) => s.questions).find((x) => x.id === questionId);
  if (!q) return null;
  if (q.kind === "text") {
    if (typeof value !== "string") return null;
    const v = value.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 80);
    return v.length >= 2 ? v : null;
  }
  const allowed = new Set((q.choices ?? []).map((c) => c.value));
  if (q.kind === "multi") {
    if (!Array.isArray(value)) return null;
    const picked = [...new Set(value.filter((v): v is string => typeof v === "string" && allowed.has(v)))];
    return picked.length && picked.length <= (q.maxChoices ?? 99) ? picked : null;
  }
  return typeof value === "string" && allowed.has(value) ? value : null;
}

/** Exact trip dates: both valid YYYY-MM-DD, end not before start, start no more than 2 years ahead. */
export function cleanTripDates(start: unknown, end: unknown, now = Date.now()): { start: string; end: string } | null {
  const ok = (d: unknown): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`));
  if (!ok(start) || !ok(end) || end < start) return null;
  const s = Date.parse(`${start}T00:00:00Z`);
  if (s > now + 2 * 365 * DAY || Date.parse(`${end}T00:00:00Z`) < now - DAY) return null;
  return { start, end };
}
