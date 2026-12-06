import { NextRequest, NextResponse } from "next/server";
import { getMemberSession } from "@/app/lib/auth";
import { setGuideEmails } from "@/app/lib/member-profile";
import { clientIp, isSameOrigin } from "@/app/lib/request-guards";
import { recordEvent } from "@/app/lib/visit-log";

// The guide-emails switch on the member home. Sign-in and account emails are always sent.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ message: "Unsupported request." }, { status: 403, headers: NO_STORE });
  const session = await getMemberSession(req.headers);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ message: "Please sign in again." }, { status: 401, headers: NO_STORE });

  let on: unknown;
  try { on = ((await req.json()) as { guideEmails?: unknown }).guideEmails; } catch { on = undefined; }
  if (typeof on !== "boolean") return NextResponse.json({ message: "Unsupported request." }, { status: 400, headers: NO_STORE });
  try {
    await setGuideEmails(userId, on, clientIp(req));
  } catch (err) {
    console.error("Email preferences error:", err);
    return NextResponse.json({ message: "We couldn’t save that right now. Please try again." }, { status: 503, headers: NO_STORE });
  }
  await recordEvent(req.headers, userId, on ? "guide_emails_on" : "guide_emails_off", {}).catch(() => {});
  return NextResponse.json({ ok: true, guideEmails: on }, { headers: NO_STORE });
}
