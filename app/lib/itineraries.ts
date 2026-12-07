import { readFile } from "fs/promises";
import path from "path";
import { createEmailLinkToken } from "./email-link-token";
import type { ItineraryCity } from "./guide-source";

// The printable 3-day itinerary PDFs. They are not in public/: they are served only through
//   /email/itinerary/[token]  the personal link in the welcome email, valid for 30 days without signing in
//   /guides/[city]/pdf        for signed-in members, any time (the page /guides/[city] explains and links to it)
// The files live in content/itineraries (see outputFileTracingIncludes in next.config.js).

export type { ItineraryCity } from "./guide-source";

type Itinerary = { city: ItineraryCity; name: string; file: string; downloadName: string; emailId: string };

export const ITINERARIES: Record<ItineraryCity, Itinerary> = {
  nyc: { city: "nyc", name: "New York City", file: "nyc-3-day-itinerary.pdf",
    downloadName: "Travels-Americas-NYC-3-Day-Itinerary.pdf", emailId: "itin-nyc" },
  orlando: { city: "orlando", name: "Orlando", file: "orlando-3-day-itinerary.pdf",
    downloadName: "Travels-Americas-Orlando-3-Day-Itinerary.pdf", emailId: "itin-orlando" },
  la: { city: "la", name: "Los Angeles", file: "la-3-day-itinerary.pdf",
    downloadName: "Travels-Americas-LA-3-Day-Itinerary.pdf", emailId: "itin-la" },
  lasvegas: { city: "lasvegas", name: "Las Vegas", file: "lasvegas-3-day-itinerary.pdf",
    downloadName: "Travels-Americas-Las-Vegas-3-Day-Itinerary.pdf", emailId: "itin-lasvegas" },
};

export function isItineraryCity(value: string): value is ItineraryCity {
  return value === "nyc" || value === "orlando" || value === "la" || value === "lasvegas";
}

/** The itinerary a personal link is for (its email ID), or null if the token is for something else. */
export function itineraryForEmailId(emailId: string): ItineraryCity | null {
  return (Object.values(ITINERARIES).find((i) => i.emailId === emailId)?.city) ?? null;
}

/** Path of a member's personal itinerary link (valid for 30 days), e.g. /email/itinerary/abc.itin-nyc.fs4.sig */
export function itineraryLinkPath(memberId: string, city: ItineraryCity, options?: Parameters<typeof createEmailLinkToken>[2]): string {
  return `/email/itinerary/${createEmailLinkToken(memberId, ITINERARIES[city].emailId, options)}`;
}

/** The member page for an itinerary (sign-in, then download). */
export function itineraryPagePath(city: ItineraryCity): string {
  return `/guides/${city}`;
}

/** The PDF as a download response: private, never cached by shared caches or indexed. */
export async function itineraryPdfResponse(city: ItineraryCity): Promise<Response> {
  const itinerary = ITINERARIES[city];
  const pdf = await readFile(path.join(process.cwd(), "content", "itineraries", itinerary.file));
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${itinerary.downloadName}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "strict-origin",
    },
  });
}
