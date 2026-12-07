import { getMemberSession } from "@/app/lib/auth";
import { memberSignInUrl } from "@/app/lib/member-access";
import { planningGuidePdfResponse } from "@/app/lib/planning-guide-content";
import { recordEvent } from "@/app/lib/visit-log";

// The planning guide PDF for signed-in members. Anyone else is sent to sign in, then to the guide page.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const session = await getMemberSession(request.headers).catch(() => null);
  const memberId = (session?.user as { id?: string } | undefined)?.id;
  if (!memberId) return Response.redirect(new URL(memberSignInUrl("/profile/guide"), request.url), 303);
  await recordEvent(request.headers, memberId, "planning_guide_download", { via: "profile" }).catch(() => {});
  return planningGuidePdfResponse();
}
