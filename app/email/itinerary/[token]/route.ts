import { readEmailLinkToken, type EmailLinkResult } from "@/app/lib/email-link-token";
import { itineraryForEmailId, itineraryPagePath, itineraryPdfResponse } from "@/app/lib/itineraries";
import { recordEvent } from "@/app/lib/visit-log";

// The personal itinerary link in the welcome email. While the token is valid (30 days) it opens the
// PDF without signing in; after that, or if it's broken, the member is sent to /guides/[city], where
// signing in gives them the PDF any time.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function readToken(token: string): EmailLinkResult {
  try { return readEmailLinkToken(token); } catch (error) {
    console.error("Itinerary link check failed", error instanceof Error ? error.message : error);
    return { status: "invalid" };
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }): Promise<Response> {
  const result = readToken((await params).token);
  const city = result.status === "invalid" ? null : itineraryForEmailId(result.claims.emailId);
  if (result.status === "valid" && city) {
    // For member profiles and the funnel (local analytics): which guide this member opened, and how.
    await recordEvent(request.headers, result.claims.memberId, "guide_download", { city, via: "email" }).catch(() => {});
    return itineraryPdfResponse(city);
  }
  const page = new URL(itineraryPagePath(city ?? "nyc"), request.url);
  page.searchParams.set("link", result.status === "expired" && city ? "expired" : "invalid");
  return Response.redirect(page, 303);
}
