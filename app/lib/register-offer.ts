import "server-only";
import { signupOfferSummary } from "./guide-emails";
import { checklistForSource, cityForSource, guideSourceFromRegisterUrl, type ItineraryCity } from "./guide-source";
import { MEMBER_GUIDES, type MemberGuide } from "./member-guides";

// What /register shows beside the form: the guide this signup will be emailed, worked out from the
// link exactly as registration does (guideSourceFromRegisterUrl, also used in app/lib/auth.ts), with
// the "what's inside" list taken from the welcome email itself, so the page never promises more.

export const CITY_NAMES: Record<ItineraryCity, string> = { nyc: "New York City", la: "Los Angeles", orlando: "Orlando", lasvegas: "Las Vegas" };

export type RegisterOffer = {
  /** True when they asked for this guide (a guide box or a guide page); false for the menu, hotel gates etc. */
  requested: boolean;
  kind: "itinerary" | "checklist";
  city: ItineraryCity;
  cityName: string;
  guide: MemberGuide;
  preview: string;     // first page of the PDF (public/guides/previews)
  bullets: string[];
};

export function registerOfferFor(params: Record<string, string | string[] | undefined>): RegisterOffer {
  const query = new URLSearchParams();
  for (const key of ["source", "next"]) if (typeof params[key] === "string") query.set(key, params[key] as string);
  const source = guideSourceFromRegisterUrl(`https://www.travelsamericas.com/register?${query}`);
  const checklist = checklistForSource(source);
  const city: ItineraryCity = checklist ?? cityForSource(source);
  const id = checklist ? `safety-checklist-${checklist}` : `itinerary-${city}`;
  const guide = MEMBER_GUIDES.find((g) => g.id === id) ?? MEMBER_GUIDES[0];
  const next = typeof params.next === "string" ? params.next : "";
  return {
    requested: query.has("source") || /^\/guides\/(checklists\/)?(nyc|la|orlando|lasvegas)$/.test(next),
    kind: checklist ? "checklist" : "itinerary",
    city,
    cityName: CITY_NAMES[city],
    guide,
    preview: `/guides/previews/${checklist ? `${checklist}-safety-checklist` : `${city}-3-day-itinerary`}.webp`,
    bullets: signupOfferSummary(source).bullets,
  };
}
