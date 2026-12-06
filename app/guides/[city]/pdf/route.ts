import { getMemberSession } from "@/app/lib/auth";
import { isItineraryCity, itineraryPagePath, itineraryPdfResponse } from "@/app/lib/itineraries";
import { recordEvent } from "@/app/lib/visit-log";

// The itinerary PDF for signed-in members. Anyone else is sent to /guides/[city] to sign in.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ city: string }> }): Promise<Response> {
  const { city } = await params;
  if (!isItineraryCity(city)) return new Response("Not Found", { status: 404 });
  const session = await getMemberSession(request.headers).catch(() => null);
  const memberId = (session?.user as { id?: string } | undefined)?.id;
  if (!memberId) return Response.redirect(new URL(itineraryPagePath(city), request.url), 303);
  await recordEvent(request.headers, memberId, "guide_download", { city, via: "profile" }).catch(() => {});
  return itineraryPdfResponse(city);
}
