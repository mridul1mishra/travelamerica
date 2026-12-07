// Which city a guide signup belongs to. Guide boxes on different city pages share topic names
// ("best-areas-to-stay", "safety-guide"...), so Orlando boxes prefix their source with "orlando-" and
// LA boxes with "la-". NYC sources stay unprefixed, as they always were. Safe to import in the browser.

export type ItineraryCity = "nyc" | "orlando" | "la";
/** Cities with a printable safety checklist (app/lib/checklists.ts). */
export type ChecklistCity = "nyc" | "la";

/** The source a guide box sends to /register (and /api/guide-request), e.g. "orlando-best-areas-to-stay". */
export function guideSourceFor(source: string, city?: string): string {
  const clean = source.trim().toLowerCase();
  const c = city?.trim().toLowerCase();
  if (c === "orlando" && !clean.startsWith("orlando")) return `orlando-${clean}`;
  // LA boxes say so too, so an LA signup never gets the NYC guide.
  if ((c === "la" || c === "los angeles") && !clean.startsWith("la-")) return `la-${clean}`;
  return clean;
}

/**
 * The safety checklist a box asked for, or null for an itinerary box. Checklist boxes have "checklist"
 * in their source (e.g. "nyc-safety-guide-hero-checklist", "la-metro-safety-checklist"); LA sources start with "la-".
 * They get the checklist only, never an itinerary.
 */
export function checklistForSource(source?: string | null): ChecklistCity | null {
  const clean = (source ?? "").trim().toLowerCase();
  if (!clean.includes("checklist") || clean.startsWith("orlando")) return null;
  return clean.startsWith("la-") ? "la" : "nyc";
}

/**
 * The itinerary city for a stored guide source: Orlando sources start with "orlando", LA sources with "la-",
 * everything else is NYC. (LA checklist sources also start with "la-", but they never get an itinerary:
 * check checklistForSource first.)
 */
export function cityForSource(source?: string | null): ItineraryCity {
  const clean = (source ?? "").trim().toLowerCase();
  if (clean.startsWith("orlando")) return "orlando";
  if (clean.startsWith("la-")) return "la";
  return "nyc";
}
