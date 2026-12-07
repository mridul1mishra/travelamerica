import { readEmailLinkToken, type EmailLinkResult } from "@/app/lib/email-link-token";
import { planningGuidePdfResponse } from "@/app/lib/planning-guide-content";
import { recordEvent } from "@/app/lib/visit-log";

// The PDF button on the personal email guide page (/email/guide/[token]). While the token is valid
// it downloads the PDF without signing in; otherwise it goes back to that page, which explains
// the link has expired and how to sign in.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function readToken(token: string): EmailLinkResult {
  try { return readEmailLinkToken(token); } catch (error) {
    console.error("Planning guide PDF link check failed", error instanceof Error ? error.message : error);
    return { status: "invalid" };
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }): Promise<Response> {
  const { token } = await params;
  const result = readToken(token);
  if (result.status === "valid") {
    await recordEvent(request.headers, result.claims.memberId, "planning_guide_download", { via: "email" }).catch(() => {});
    return planningGuidePdfResponse();
  }
  return Response.redirect(new URL(`/email/guide/${encodeURIComponent(token)}`, request.url), 303);
}
