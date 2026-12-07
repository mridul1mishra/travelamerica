import { readEmailLinkToken, type EmailLinkResult } from "@/app/lib/email-link-token";
import { checklistForEmailId, checklistPath, checklistPdfResponse } from "@/app/lib/checklists";
import { recordEvent } from "@/app/lib/visit-log";

// The personal checklist link in the welcome email. While the token is valid (30 days) it opens the
// PDF without signing in; after that, or if it's broken, the member is sent to /guides/checklists/[city],
// which asks them to sign in and then gives them the PDF.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function readToken(token: string): EmailLinkResult {
  try { return readEmailLinkToken(token); } catch (error) {
    console.error("Checklist link check failed", error instanceof Error ? error.message : error);
    return { status: "invalid" };
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }): Promise<Response> {
  const result = readToken((await params).token);
  const city = result.status === "invalid" ? null : checklistForEmailId(result.claims.emailId);
  if (result.status === "valid" && city) {
    await recordEvent(request.headers, result.claims.memberId, "checklist_download", { city, via: "email" }).catch(() => {});
    return checklistPdfResponse(city);
  }
  // Expired: sign in for the same checklist. Broken: the member home lists every guide.
  return Response.redirect(new URL(city ? checklistPath(city) : "/profile", request.url), 303);
}
