import { NextRequest, NextResponse } from "next/server";
import { getMemberSession } from "@/app/lib/auth";
import { saveProfileAnswer } from "@/app/lib/member-profile";
import { isSameOrigin } from "@/app/lib/request-guards";
import { recordEvent } from "@/app/lib/visit-log";

// Saves one answer from the profile card on the member home. Every question is optional,
// so the client only calls this for answers the member actually gave.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ message: "Unsupported request." }, { status: 403, headers: NO_STORE });
  const session = await getMemberSession(req.headers);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ message: "Please sign in again." }, { status: 401, headers: NO_STORE });

  let body: { question?: unknown; value?: unknown; start?: unknown; end?: unknown };
  try { body = await req.json(); } catch { body = {}; }
  const question = typeof body.question === "string" ? body.question : "";
  try {
    if (!(await saveProfileAnswer(userId, question, body.value, { start: body.start, end: body.end }))) {
      return NextResponse.json({ message: "Please check that answer." }, { status: 400, headers: NO_STORE });
    }
  } catch (err) {
    console.error("Profile answer error:", err);
    return NextResponse.json({ message: "We couldn’t save that right now. Please try again." }, { status: 503, headers: NO_STORE });
  }
  // Which question, not the answer itself: answers stay in the member database.
  await recordEvent(req.headers, userId, "profile_question_answered", { question }).catch(() => {});
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
