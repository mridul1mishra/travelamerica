import { NextRequest, NextResponse } from "next/server";
import { readEmailLinkToken } from "@/app/lib/email-link-token";
import { loadMemberHome, saveProfileAnswer } from "@/app/lib/member-profile";
import { EMAIL_ANSWERS, cityForEmailId } from "@/app/lib/nurture/answers";
import { isSameOrigin } from "@/app/lib/request-guards";
import { recordEvent } from "@/app/lib/visit-log";

// Saves a one-click answer from a nurturing email. Called by the answer page after it opens (not by the
// email link itself, so mail scanners that open every link don't save answers). The token identifies the
// member; it never signs anyone in. Expired tokens still count (lead nurturing plan, "Email links").
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ message: "Unsupported request." }, { status: 403, headers: NO_STORE });
  let body: { token?: unknown; question?: unknown; choice?: unknown; start?: unknown; end?: unknown };
  try { body = await req.json(); } catch { body = {}; }
  const read = typeof body.token === "string" ? readEmailLinkToken(body.token) : { status: "invalid" as const };
  if (read.status === "invalid") return NextResponse.json({ message: "This link isn't valid." }, { status: 400, headers: NO_STORE });
  const { memberId, emailId } = read.claims;
  const question = String(body.question ?? "");
  try {
    if (question === "dates") {
      // O1/O2 go out in the member's city's version, so their dates belong to that city's trip.
      // Welcome-series emails cover every city: use the city the member picked, else their sign-up city.
      const home = await loadMemberHome(memberId);
      const picked = home?.answers.destination && home.answers.destination !== "not-sure" ? home.answers.destination : null;
      const city = cityForEmailId(emailId, picked ?? home?.requestedCity);
      const okCity = await saveProfileAnswer(memberId, "destination", city);
      const okDates = okCity && await saveProfileAnswer(memberId, "timing", "exact", { start: body.start, end: body.end });
      if (!okDates) return NextResponse.json({ message: "Please check the dates." }, { status: 400, headers: NO_STORE });
    } else {
      const spec = EMAIL_ANSWERS[question];
      const choice = spec?.choices[String(body.choice ?? "")];
      if (!spec || !choice) return NextResponse.json({ message: "Unsupported answer." }, { status: 400, headers: NO_STORE });
      let value: string | string[] = choice.value;
      if (question === "interests") { // add to the member's picks (up to 3)
        const home = await loadMemberHome(memberId);
        const current = home?.answers.interests ?? [];
        value = current.includes(choice.value) ? current : current.length < 3 ? [...current, choice.value] : [...current.slice(1), choice.value];
      }
      if (!(await saveProfileAnswer(memberId, spec.profileQuestion, value))) {
        return NextResponse.json({ message: "We couldn't save that." }, { status: 400, headers: NO_STORE });
      }
    }
  } catch (err) {
    console.error("Email answer error:", err);
    return NextResponse.json({ message: "We couldn't save that right now. Please try again." }, { status: 503, headers: NO_STORE });
  }
  await recordEvent(req.headers, memberId, "email_answer", { question, email: emailId }).catch(() => {});
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
