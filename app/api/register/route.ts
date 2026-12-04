import { createVerifiedMember, memberExists, memberName, memberPhone, sendMemberCodeEmail } from "@/app/lib/auth";
import { notifyRegistrationFailure } from "@/app/lib/member-registration-notification";
import { recordEvent } from "@/app/lib/visit-log";
import {
  checkRegistrationCode, finishRegistration, firstFailureAlert, registrationAvailable, resendRegistrationCode,
  startRegistration, type RegistrationResult,
} from "@/app/lib/pending-registration";

// Registration held in Upstash until the email is verified (see app/lib/pending-registration.ts).
// POST { action: "start", name, email, password, phone? } -> emails a code
// POST { action: "resend", email }                        -> emails a new code
// POST { action: "verify", email, otp, password }         -> creates the member in Neon and signs in
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store, max-age=0" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });
const fromResult = (result: RegistrationResult) =>
  result.ok ? reply({ success: true }) : reply({ code: result.code, message: result.message }, result.status);
const unavailable = () => reply({ code: "REGISTRATION_UNAVAILABLE", message: "Registration is temporarily unavailable. Please try again later." }, 503);

function clientIp(request: Request): string | null {
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return /^[0-9a-f.:]{3,45}$/i.test(ip) ? ip : null;
}

/** Which guide a new member gets: ?source= on the /register page they signed up from. */
function guideSource(request: Request): string {
  try {
    const source = new URL(request.headers.get("referer") ?? "").searchParams.get("source")?.trim().toLowerCase() ?? "";
    return /^[a-z0-9][a-z0-9-]{0,79}$/.test(source) ? source : "register";
  } catch {
    return "register";
  }
}

const validEmail = (email: string) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export async function POST(request: Request): Promise<Response> {
  if (request.headers.get("origin") !== new URL(request.url).origin) return reply({ message: "Untrusted origin." }, 403);
  if (!registrationAvailable()) return unavailable();
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  // Sign-up funnel steps for the site's own analytics (never the email or name).
  const step = body?.action === "verify" ? "verify" : "start";
  const note = (event: string, data: Record<string, string>, member = "") =>
    recordEvent(request.headers, member, event, data).catch(() => {});
  const failed = async (response: Response) => {
    const code = await response.clone().json().then((b: { code?: unknown }) => String(b.code ?? response.status)).catch(() => String(response.status));
    await note("signup_error", { step, code: code.slice(0, 40) });
    return response;
  };
  if (!validEmail(email)) return failed(reply({ code: "INVALID_EMAIL", message: "Enter a valid email address." }, 400));

  try {
    if (body?.action === "start") {
      let name: string, phone: string | null;
      try {
        name = memberName(body.name);
        phone = memberPhone(body.phone);
      } catch (error) {
        return failed(reply({ code: "INVALID_INPUT", message: (error as Error).message || "Check your details." }, 400));
      }
      const password = body.password;
      if (typeof password !== "string" || password.length < 8 || password.length > 128) {
        return failed(reply({ code: "INVALID_PASSWORD", message: "Use a password of 8 to 128 characters." }, 400));
      }
      // If Neon can't be reached, the registration still waits in Upstash; it's checked again at verification.
      if (await memberExists(email)) {
        return failed(reply({ code: "USER_ALREADY_EXISTS", message: "This email is already registered. Sign in instead." }, 422));
      }
      const source = guideSource(request);
      const started = await startRegistration({ name, email, phone, password }, { ip: clientIp(request), source }, sendMemberCodeEmail);
      if (!started.ok) return failed(fromResult(started));
      await note("signup_submitted", { source });
      return fromResult(started);
    }

    if (body?.action === "resend") return fromResult(await resendRegistrationCode(email, sendMemberCodeEmail));

    if (body?.action === "verify") {
      const otp = typeof body.otp === "string" ? body.otp : "";
      const password = typeof body.password === "string" ? body.password : "";
      const pending = await checkRegistrationCode(email, otp, password);
      if (!pending) return failed(reply({ code: "INVALID_OTP", message: "Invalid code." }, 400));
      let result: Awaited<ReturnType<typeof createVerifiedMember>>;
      try {
        result = await createVerifiedMember(pending, password, request.headers);
      } catch (error) {
        // Verified, but not saved to the member table: tell the owner (info@travelsamericas.com).
        console.error("[member-registration] SAVE_TO_MEMBER_TABLE_FAILED");
        if (await firstFailureAlert(email)) {
          await notifyRegistrationFailure({ name: pending.name, email: pending.email, phone: pending.phone, error });
        }
        return unavailable();
      }
      await finishRegistration(email);
      if (result.status === "exists") {
        return failed(reply({ code: "USER_ALREADY_EXISTS", message: "This email is already registered. Sign in instead." }, 409));
      }
      await note("email_verified", { source: pending.guideEmailsSource }, result.userId);
      const response = reply({ success: true });
      for (const cookie of result.cookies) response.headers.append("Set-Cookie", cookie);
      return response;
    }
    return reply({ message: "Unknown action." }, 400);
  } catch {
    console.error("[member-registration] FAILED");
    return unavailable();
  }
}
