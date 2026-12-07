// The guides on the member home, ordered by relevance: the one they signed up for ("Sent to you"),
// then the guide for their next trip's city ("For your next trip"), then everything else.
// Same path as PLANNING_GUIDE_PDF in planning-guide-content.ts (server-only); this file is client-safe.
// Members only: signed-out visitors are sent to sign in (app/profile/guide/pdf/route.ts).
const PLANNING_GUIDE_PDF = "/profile/guide/pdf";

export type MemberGuide = {
  id: string; city: string | null; title: string; cover: "orlando" | "nyc" | "la" | "lasvegas" | "plan" | "soon"; label: string;
  description: string; meta: string; href?: string; buttonLabel?: string; pdfHref?: string; comingSoon?: boolean;
};
export type PlacedGuide = MemberGuide & { tag?: "sent" | "trip" };

export const MEMBER_GUIDES: MemberGuide[] = [
  { id: "itinerary-orlando", city: "orlando", title: "Orlando 3-Day Itinerary", cover: "orlando", label: "Orlando · 3 days",
    description: "Universal with single-rider tips, a Kennedy Space Center day trip and a slower local day. Costs, directions and a budget.",
    meta: "PDF · 6 pages", href: "/guides/orlando/pdf", buttonLabel: "View itinerary" },
  { id: "itinerary-nyc", city: "nyc", title: "NYC 3-Day Itinerary", cover: "nyc", label: "New York City · 3 days",
    description: "The iconic highlights in three days, planned by area: Central Park, Midtown, Lower Manhattan and Brooklyn.",
    meta: "PDF · 5 pages", href: "/guides/nyc/pdf", buttonLabel: "View itinerary" },
  { id: "itinerary-la", city: "la", title: "LA 3-Day Itinerary", cover: "la", label: "Los Angeles · 3 days",
    description: "Hollywood and Griffith Observatory, Santa Monica and Venice, then Downtown. Metro and car options, costs and a budget.",
    meta: "PDF · 7 pages", href: "/guides/la/pdf", buttonLabel: "View itinerary" },
  { id: "itinerary-lasvegas", city: "lasvegas", title: "Las Vegas 3-Day Itinerary", cover: "lasvegas", label: "Las Vegas · 3 days",
    description: "The Center Strip on foot, Downtown and Fremont Street, then Red Rock Canyon. Monorail and car options, costs and a budget.",
    meta: "PDF · 7 pages", href: "/guides/lasvegas/pdf", buttonLabel: "View itinerary" },
  { id: "planning-guide", city: null, title: "Planning Guide", cover: "plan", label: "All four cities",
    description: "How to plan a trip to New York, Los Angeles, Orlando or Las Vegas: when to go, where to stay, getting around.",
    meta: "Web + PDF", href: "/profile/guide", buttonLabel: "Read online", pdfHref: PLANNING_GUIDE_PDF },
  // city: null keeps the checklists out of the "Sent to you" / "For your next trip" slots, which belong to the itineraries.
  { id: "safety-checklist-nyc", city: null, title: "NYC Safety Checklist", cover: "nyc", label: "New York City · safety",
    description: "Printable checklist for arriving, the subway, nights out and getting home safely.",
    meta: "PDF · 2 pages", href: "/guides/checklists/nyc", buttonLabel: "View checklist" },
  { id: "safety-checklist-la", city: null, title: "LA Safety Checklist", cover: "la", label: "Los Angeles · safety",
    description: "Printable checklist for LAX, driving and parking, Metro, nights out and earthquakes.",
    meta: "PDF · 2 pages", href: "/guides/checklists/la", buttonLabel: "View checklist" },
];

/**
 * requested: the guide they signed up for, as a guide ID (e.g. "safety-checklist-la") or a city (its itinerary);
 * tripCity: the city of their next trip (profile).
 */
export function orderGuides(requested: string | null, tripCity: string | null, guides = MEMBER_GUIDES): { top: PlacedGuide[]; more: PlacedGuide[] } {
  const sent = requested ? (guides.find((g) => g.id === requested && !g.comingSoon)
    ?? guides.find((g) => g.city === requested && !g.comingSoon)) : undefined;
  const trip = tripCity ? guides.find((g) => g.city === tripCity && !g.comingSoon && g !== sent) : undefined;
  const top: PlacedGuide[] = [...(sent ? [{ ...sent, tag: "sent" as const }] : []), ...(trip ? [{ ...trip, tag: "trip" as const }] : [])];
  // Nobody to place on top (e.g. registered without a guide box, no trip yet): the itineraries lead.
  if (!top.length) top.push(...guides.filter((g) => g.city && !g.comingSoon).slice(0, 2));
  const more = guides.filter((g) => !top.some((t) => t.id === g.id));
  return { top, more };
}
