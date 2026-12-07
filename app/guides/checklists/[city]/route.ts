import { getMemberSession } from "@/app/lib/auth";
import { checklistPdfResponse, checklistSignInUrl, isChecklistCity } from "@/app/lib/checklists";
import { recordEvent } from "@/app/lib/visit-log";

// The safety checklist PDF for signed-in members. Anyone else is sent to sign in, then back here.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ city: string }> }): Promise<Response> {
  const { city } = await params;
  if (!isChecklistCity(city)) return new Response("Not Found", { status: 404 });
  const session = await getMemberSession(request.headers).catch(() => null);
  const memberId = (session?.user as { id?: string } | undefined)?.id;
  if (!memberId) return Response.redirect(new URL(checklistSignInUrl(city), request.url), 303);
  await recordEvent(request.headers, memberId, "checklist_download", { city, via: "profile" }).catch(() => {});
  return checklistPdfResponse(city);
}
