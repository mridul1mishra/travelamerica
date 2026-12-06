// Which city a guide signup belongs to. Guide boxes on different city pages share topic names
// ("best-areas-to-stay", "safety-guide"...), so Orlando boxes prefix their source with "orlando-".
// NYC sources stay unprefixed, as they always were. Safe to import in the browser.

export type ItineraryCity = "nyc" | "orlando";

/** The source a guide box sends to /register (and /api/guide-request), e.g. "orlando-best-areas-to-stay". */
export function guideSourceFor(source: string, city?: string): string {
  const clean = source.trim().toLowerCase();
  return city?.trim().toLowerCase() === "orlando" && !clean.startsWith("orlando") ? `orlando-${clean}` : clean;
}

/** The itinerary city for a stored guide source: Orlando sources start with "orlando", everything else is NYC. */
export function cityForSource(source?: string | null): ItineraryCity {
  return (source ?? "").trim().toLowerCase().startsWith("orlando") ? "orlando" : "nyc";
}
