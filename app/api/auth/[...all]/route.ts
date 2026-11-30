import { getAuth, memberAuthConfigurationIssues, sendMemberCodeEmail } from "@/app/lib/auth";
import {
  FALLBACK_COOKIE, deleteFallbackSession, fallbackAvailable, fallbackCookie, readFallbackSession,
  sendFallbackCode, verifyFallbackCode, type FallbackMember,
} from "@/app/lib/auth-fallback";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function noStore(response: Response): Response {
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  response.headers.set("Vary", "Cookie");
  return response;
}

function unavailable(): Response {
  return noStore(Response.json({
    code: "MEMBER_AUTH_UNAVAILABLE",
    message: "Member sign-in is temporarily unavailable. Please try again later.",
  }, { status: 503 }));
}

// Paths the Upstash fallback can answer when Neon fails (see app/lib/auth-fallback.ts).
const FALLBACK_POSTS = new Set(["/email-otp/send-verification-otp", "/sign-in/email-otp"]);

function authPath(request: Request): string {
  return new URL(request.url).pathname.replace(/^\/api\/auth/, "") || "/";
}

function sessionBody(member: FallbackMember) {
  const now = new Date().toISOString();
  const user = { id: member.id, email: member.email, emailVerified: true, name: "", image: null, createdAt: now, updatedAt: now };
  return {
    session: { id: member.id, userId: member.id, token: "", expiresAt: new Date(member.expiresAt).toISOString(), createdAt: now, updatedAt: now },
    user,
  };
}

function clientIp(request: Request): string | null {
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return /^[0-9a-f.:]{3,45}$/i.test(ip) ? ip : null;
}

/** Answers a request from Upstash after Neon failed, or returns null if this path can't be. */
async function fallback(path: string, request: Request): Promise<Response | null> {
  if (!fallbackAvailable()) return null;
  const cookie = request.headers.get("cookie");
  try {
    if (path === "/get-session" && request.method === "GET") {
      const member = await readFallbackSession(cookie);
      return noStore(Response.json(member ? sessionBody(member) : null));
    }
    if (path === "/sign-out" && request.method === "POST") {
      await deleteFallbackSession(cookie);
      const response = noStore(Response.json({ success: true }));
      response.headers.append("Set-Cookie", fallbackCookie(null));
      return response;
    }
    if (!FALLBACK_POSTS.has(path) || request.method !== "POST") return null;
    if (request.headers.get("origin") !== new URL(request.url).origin) {
      return noStore(Response.json({ message: "Untrusted origin." }, { status: 403 }));
    }
    const body = await request.json().catch(() => null) as { email?: unknown; otp?: unknown; type?: unknown } | null;
    if (typeof body?.email !== "string") return null;
    if (path === "/email-otp/send-verification-otp") {
      if (body.type !== "sign-in") return null;
      const result = await sendFallbackCode(body.email, clientIp(request), sendMemberCodeEmail);
      return noStore(result.ok ? Response.json({ success: true })
        : Response.json({ code: result.code, message: result.message }, { status: result.status }));
    }
    const signedIn = typeof body.otp === "string" ? await verifyFallbackCode(body.email, body.otp) : null;
    if (!signedIn) return noStore(Response.json({ code: "INVALID_OTP", message: "Invalid OTP" }, { status: 400 }));
    const member = { id: "", email: signedIn.email, expiresAt: signedIn.expiresAt };
    const response = noStore(Response.json({ token: null, user: sessionBody(member).user }));
    response.headers.append("Set-Cookie", fallbackCookie(signedIn.token));
    return response;
  } catch {
    console.error("[member-auth] FALLBACK_FAILED");
    return null;
  }
}

async function handle(request: Request): Promise<Response> {
  const path = authPath(request);
  // Registration goes through /api/register, which keeps it in Upstash until the email is verified.
  if (path === "/sign-up/email") {
    return noStore(Response.json({ code: "USE_REGISTER", message: "Please register from the registration page." }, { status: 404 }));
  }
  // The fallback may need the request body after better-auth has read it.
  const backup = FALLBACK_POSTS.has(path) || path === "/sign-out" ? request.clone() : request;
  const hasFallbackCookie = request.headers.get("cookie")?.includes(`${FALLBACK_COOKIE}=`) ?? false;
  let initialized = false;
  try {
    const auth = getAuth();
    initialized = true;
    const response = await auth.handler(request);
    // Keep database and mail-provider errors private, including errors handled by the auth router.
    if (response.status >= 500) {
      console.error("[member-auth] AUTH_HANDLER_FAILURE");
      return (await fallback(path, backup)) ?? unavailable();
    }
    // A code sent through the fallback isn't in Neon, so Neon rejects it: check Upstash too.
    if (path === "/sign-in/email-otp" && response.status === 400) {
      const fromUpstash = await fallback(path, backup);
      if (fromUpstash?.ok) return fromUpstash;
    }
    if (hasFallbackCookie) {
      // Someone signed in through the fallback stays signed in after Neon recovers,
      // and signing out also ends that sign-in.
      if (path === "/get-session" && await response.clone().json().catch(() => null) === null) {
        return (await fallback(path, backup)) ?? noStore(response);
      }
      if (path === "/sign-out") {
        await deleteFallbackSession(request.headers.get("cookie"));
        response.headers.append("Set-Cookie", fallbackCookie(null));
      }
    }
    return noStore(response);
  } catch {
    const issues = memberAuthConfigurationIssues();
    console.error("[member-auth]", issues.length ? issues.join(", ") : initialized ? "AUTH_HANDLER_FAILURE" : "AUTH_INITIALIZATION_FAILURE");
    return (await fallback(path, backup)) ?? unavailable();
  }
}

export const GET = handle;
export const POST = handle;
