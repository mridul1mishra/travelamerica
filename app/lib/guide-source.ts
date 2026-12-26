// Which city a guide signup belongs to. Guide boxes on different city pages share topic names
// ("best-areas-to-stay", "safety-guide"...), so Orlando boxes prefix their source with "orlando-" and
// LA boxes with "la-", Las Vegas boxes with "lasvegas-". NYC sources stay unprefixed, as they always were.
// "lasvegas-" never matches "la-" (the hyphen), so the two never mix. Safe to import in the browser.

export type ItineraryCity = "nyc" | "orlando" | "la" | "lasvegas";
/** Cities with a printable safety checklist (app/lib/checklists.ts). */
export type ChecklistCity = "nyc" | "la";

/**
 * Which guide a new member gets, from the /register link they signed up on (the request's Referer):
 * its ?source= (set by the guide boxes), else the city of the page they'll return to (?next=), so a
 * visitor who registers from an LA or Las Vegas hotel page, itinerary page or menu gets that city's
 * welcome email, not NYC's. NYC pages and anything else stay "register" (the NYC email), as before.
 */
export function guideSourceFromRegisterUrl(url: string | null | undefined): string {
  let params: URLSearchParams;
  try { params = new URL(url ?? "").searchParams; } catch { return "register"; }
  const source = params.get("source")?.trim().toLowerCase() ?? "";
  if (source) return /^[a-z0-9][a-z0-9-]{0,79}$/.test(source) ? source : "register";
  const next = params.get("next") ?? "";
  // The members-only checklist pages: they signed up for the checklist.
  let m = next.match(/^\/guides\/checklists\/(nyc|la)$/);
  if (m) return m[1] === "la" ? "la-checklist-register" : "checklist-register";
  m = next.match(/^\/guides\/(la|lasvegas|orlando)$/) ?? next.match(/^\/destination\/(la|lasvegas|orlando)\/hotel(?:[/?]|$)/);
  return m ? `${m[1]}-register` : "register";
}

/** The city hotels page for a city page, e.g. /destination/la/things-to-do -> /destination/la/hotel (else undefined). */
export function cityHotelsPathFor(pathname: string | null | undefined): string | undefined {
  const m = (pathname ?? "").match(/^\/destination\/(nyc|la|orlando|lasvegas)(?:\/|$)/);
  return m ? `/destination/${m[1]}/hotel` : undefined;
}

/** The source a guide box sends to /register (and /api/guide-request), e.g. "orlando-best-areas-to-stay". */
export function guideSourceFor(source: string, city?: string): string {
  const clean = source.trim().toLowerCase();
  const c = city?.trim().toLowerCase();
  if (c === "orlando" && !clean.startsWith("orlando")) return `orlando-${clean}`;
  // LA boxes say so too, so an LA signup never gets the NYC guide.
  if ((c === "la" || c === "los angeles") && !clean.startsWith("la-")) return `la-${clean}`;
  if ((c === "las vegas" || c === "lasvegas") && !clean.startsWith("lasvegas-")) return `lasvegas-${clean}`;
  return clean;
}

/**
 * The safety checklist a box asked for, or null for an itinerary box. Checklist boxes have "checklist"
 * in their source (e.g. "nyc-safety-guide-hero-checklist", "la-metro-safety-checklist"); LA sources start with "la-".
 * They get the checklist only, never an itinerary.
 */
export function checklistForSource(source?: string | null): ChecklistCity | null {
  const clean = (source ?? "").trim().toLowerCase();
  // Orlando and Las Vegas have no safety checklist.
  if (!clean.includes("checklist") || clean.startsWith("orlando") || clean.startsWith("lasvegas")) return null;
  return clean.startsWith("la-") ? "la" : "nyc";
}

/**
 * The itinerary city for a stored guide source: Orlando sources start with "orlando", LA sources with "la-",
 * Las Vegas sources with "lasvegas-",
 * everything else is NYC. (LA checklist sources also start with "la-", but they never get an itinerary:
 * check checklistForSource first.)
 */
export function cityForSource(source?: string | null): ItineraryCity {
  const clean = (source ?? "").trim().toLowerCase();
  if (clean.startsWith("orlando")) return "orlando";
  if (clean.startsWith("la-")) return "la";
  if (clean.startsWith("lasvegas-")) return "lasvegas";
  return "nyc";
}

/**
 * Cities whose follow-up email series (app/lib/nurture) is live. A city goes in here only once its
 * O1/O2 versions and library emails are approved (APPROVED_EMAILS in app/lib/nurture/schedule.ts):
 * this one list switches on its sending, its sign-up boxes' "followed by a few more emails" line and
 * the series for its members, including members who signed up before it went live.
 */
export const FOLLOW_UP_CITIES: readonly ItineraryCity[] = ["nyc", "la"];

/**
 * Whether a signup from this source gets the follow-up email series (app/lib/nurture, run by
 * app/api/drip): sign-ups (itinerary or checklist) from a city in FOLLOW_UP_CITIES. Other cities'
 * sign-ups get their welcome email only.
 */
export function getsFollowUpEmails(source?: string | null): boolean {
  const checklist = checklistForSource(source);
  const city = checklist ?? cityForSource(source);
  return FOLLOW_UP_CITIES.includes(city);
}
