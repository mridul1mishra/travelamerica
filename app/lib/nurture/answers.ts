// One-click answers in nurturing emails: /email/answer/<question>/<token>/<choice>. The choice values are
// the profile's own (app/lib/profile-sections.ts); "friends" (O2) is the profile's "group".
export const EMAIL_ANSWERS: Record<string, { profileQuestion: string; title: string; choices: Record<string, { value: string; label: string }> }> = {
  party: { profileQuestion: "party", title: "Who's going", choices: {
    solo: { value: "solo", label: "Just me" }, couple: { value: "couple", label: "Couple" },
    family: { value: "family", label: "Family with kids" }, friends: { value: "group", label: "Group of friends" } } },
  budget: { profileQuestion: "budget", title: "Nightly hotel budget", choices: {
    "under-150": { value: "under-150", label: "Under $150" }, "150-250": { value: "150-250", label: "$150–250" },
    "250-400": { value: "250-400", label: "$250–400" }, "400-plus": { value: "400-plus", label: "$400+" } } },
  concern: { profileQuestion: "concern", title: "Main concern", choices: {
    night: { value: "night", label: "Night safety" }, transit: { value: "transit", label: "The subway" },
    areas: { value: "areas", label: "Which areas to avoid" }, scams: { value: "scams", label: "Scams" }, none: { value: "none", label: "None really" } } },
  city: { profileQuestion: "destination", title: "City you're planning", choices: {
    nyc: { value: "nyc", label: "New York" }, la: { value: "la", label: "Los Angeles" },
    orlando: { value: "orlando", label: "Orlando" }, lasvegas: { value: "lasvegas", label: "Las Vegas" },
    "not-sure": { value: "not-sure", label: "Not sure yet" } } },
  interests: { profileQuestion: "interests", title: "Interests", choices: Object.fromEntries(
    ["food", "museums", "shows", "nightlife", "shopping", "outdoors"].map((v) => [v, { value: v, label: v[0].toUpperCase() + v.slice(1) }])) },
};

/**
 * The city an email belongs to: library emails say so in their ID (LA-3). Onboarding emails (O1, O2) are
 * sent in each city's version, so for those pass the member's city (their guide source's city); NYC if unknown.
 */
export function cityForEmailId(emailId: string, memberCity?: string | null): string {
  if (emailId.startsWith("NYC-")) return "nyc";
  if (emailId.startsWith("LA-")) return "la";
  if (emailId.startsWith("ORL-")) return "orlando";
  if (emailId.startsWith("LV-")) return "lasvegas";
  return memberCity ?? "nyc";
}
