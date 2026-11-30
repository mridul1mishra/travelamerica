import "server-only";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

// Email-code sign-in through Upstash, used only when Neon fails.
// The normal path (better-auth on Neon) is always tried first; app/api/auth/[...all]/route.ts
// switches to these functions when that request fails with a server error.
// Being signed in only unlocks hotel reviews, prices and the admin pages, so this keeps no
// account: proving the email with a code is enough. Neon is not needed at all on this path, so
// registration can't be checked while it's down.

const CODE_TTL = 5 * 60;                 // seconds a code is valid
const CODE_ATTEMPTS = 3;                 // wrong guesses allowed per code
const SENDS_PER_EMAIL = 3;               // codes per email per 10 minutes
const SENDS_PER_IP = 10;                 // codes per visitor IP per 10 minutes
const SEND_WINDOW = 10 * 60;
export const FALLBACK_SESSION_TTL = 7 * 24 * 60 * 60;
export const FALLBACK_COOKIE = "ta_fallback_session";
const PREFIX = "member-fallback:";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const normalizeEmail = (email: string) => email.trim().toLowerCase();
const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;

function upstashConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}
export const fallbackAvailable = () => upstashConfig() !== null;

/** Runs Upstash commands in one request (also used by pending-registration.ts). */
export async function upstash(commands: (string | number)[][]): Promise<unknown[]> {
  const config = upstashConfig();
  if (!config) throw new Error("UPSTASH_NOT_CONFIGURED");
  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) throw new Error(`UPSTASH_${response.status}`);
  const results = await response.json() as { result?: unknown; error?: string }[];
  if (results.some(r => r.error)) throw new Error("UPSTASH_COMMAND_FAILED");
  return results.map(r => r.result);
}

async function countWithin(key: string, window: number): Promise<number> {
  const [count] = await upstash([["INCR", key], ["EXPIRE", key, window, "NX"]]);
  return Number(count);
}

export type FallbackResult = { ok: true } | { ok: false; status: number; code: string; message: string };

/** Creates a code in Upstash and emails it. */
export async function sendFallbackCode(rawEmail: string, ip: string | null,
  sendEmail: (data: { email: string; otp: string; type: "sign-in" }) => Promise<void>): Promise<FallbackResult> {
  const email = normalizeEmail(rawEmail);
  if (!validEmail(email)) return { ok: false, status: 400, code: "INVALID_EMAIL", message: "Enter a valid email address." };
  const emailKey = sha256(email);
  if (await countWithin(`${PREFIX}send:email:${emailKey}`, SEND_WINDOW) > SENDS_PER_EMAIL
    || (ip && await countWithin(`${PREFIX}send:ip:${sha256(ip)}`, SEND_WINDOW) > SENDS_PER_IP)) {
    return { ok: false, status: 429, code: "TOO_MANY_REQUESTS", message: "Too many code requests." };
  }
  const otp = String(randomInt(0, 1_000_000)).padStart(6, "0");
  // A new code replaces the previous one and resets its attempts.
  await upstash([
    ["SET", `${PREFIX}code:${emailKey}`, sha256(`${email}:${otp}`), "EX", CODE_TTL],
    ["DEL", `${PREFIX}tries:${emailKey}`],
  ]);
  await sendEmail({ email, otp, type: "sign-in" });
  console.error("[member-auth] FALLBACK_CODE_SENT");
  return { ok: true };
}

/** Checks a code; on success returns a new sign-in token (stored in Upstash, hashed). */
export async function verifyFallbackCode(rawEmail: string, otp: string): Promise<{ token: string; email: string; expiresAt: number } | null> {
  const email = normalizeEmail(rawEmail);
  if (!validEmail(email) || !/^\d{6}$/.test(otp)) return null;
  const emailKey = sha256(email);
  const codeKey = `${PREFIX}code:${emailKey}`;
  const triesKey = `${PREFIX}tries:${emailKey}`;
  const [stored, tries] = await upstash([["GET", codeKey], ["INCR", triesKey], ["EXPIRE", triesKey, CODE_TTL, "NX"]]);
  if (typeof stored !== "string") return null;
  if (Number(tries) > CODE_ATTEMPTS) {
    await upstash([["DEL", codeKey]]);
    return null;
  }
  const expected = Buffer.from(stored, "hex");
  const actual = Buffer.from(sha256(`${email}:${otp}`), "hex");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  // Single use: only the request that deletes the code may sign in.
  const [deleted] = await upstash([["DEL", codeKey], ["DEL", triesKey]]);
  if (Number(deleted) !== 1) return null;
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + FALLBACK_SESSION_TTL * 1000;
  await upstash([["SET", `${PREFIX}session:${sha256(token)}`, JSON.stringify({ email, expiresAt }), "EX", FALLBACK_SESSION_TTL]]);
  console.error("[member-auth] FALLBACK_SIGN_IN");
  return { token, email, expiresAt };
}

function cookieToken(cookieHeader: string | null): string | null {
  const match = cookieHeader?.match(new RegExp(`(?:^|;\\s*)${FALLBACK_COOKIE}=([A-Za-z0-9_-]{43})(?:;|$)`));
  return match?.[1] ?? null;
}

export type FallbackMember = { id: string; email: string; expiresAt: number };

/** The member signed in through the fallback, from the request's cookie, or null. */
export async function readFallbackSession(cookieHeader: string | null): Promise<FallbackMember | null> {
  const token = cookieToken(cookieHeader);
  if (!token || !fallbackAvailable()) return null;
  try {
    const [raw] = await upstash([["GET", `${PREFIX}session:${sha256(token)}`]]);
    if (typeof raw !== "string") return null;
    const data = JSON.parse(raw) as { email?: unknown; expiresAt?: unknown };
    if (typeof data.email !== "string" || typeof data.expiresAt !== "number" || data.expiresAt <= Date.now()) return null;
    return { id: `fallback_${sha256(data.email).slice(0, 24)}`, email: data.email, expiresAt: data.expiresAt };
  } catch {
    return null;
  }
}

export async function deleteFallbackSession(cookieHeader: string | null): Promise<void> {
  const token = cookieToken(cookieHeader);
  if (!token || !fallbackAvailable()) return;
  try { await upstash([["DEL", `${PREFIX}session:${sha256(token)}`]]); } catch { /* cookie is cleared anyway */ }
}

export function fallbackCookie(token: string | null): string {
  return token
    ? `${FALLBACK_COOKIE}=${token}; Path=/; Max-Age=${FALLBACK_SESSION_TTL}; HttpOnly; Secure; SameSite=Lax`
    : `${FALLBACK_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}
