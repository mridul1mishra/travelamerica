import "server-only";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { fallbackAvailable, upstash } from "./auth-fallback";
import type { VerifiedRegistration } from "./auth";

// New registrations wait in Upstash until the email is verified; nothing is written to Neon
// before that. "Create account" stores the details (password as a hash) and emails a code;
// "Verify and continue" checks it, and only then is the member created in Neon
// (createVerifiedMember in auth.ts). Unverified registrations expire after PENDING_TTL.

const PENDING_TTL = 30 * 60;         // seconds an unverified registration is kept
const CODE_TTL = 5 * 60;             // seconds a code is valid
const CODE_ATTEMPTS = 3;             // wrong guesses allowed per code
const WINDOW = 10 * 60;
const STARTS_PER_IP = 3;             // "Create account" per visitor IP per 10 minutes
const CODES_PER_EMAIL = 3;           // codes per email per 10 minutes
const PREFIX = "member-registration:";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const keys = (email: string) => {
  const id = sha256(email);
  return { pending: `${PREFIX}pending:${id}`, code: `${PREFIX}code:${id}`, tries: `${PREFIX}tries:${id}`, sends: `${PREFIX}sends:${id}` };
};
type Send = (data: { email: string; otp: string; type: "email-verification" }) => Promise<void>;
export type RegistrationResult = { ok: true } | { ok: false; status: number; code: string; message: string };

const tooMany: RegistrationResult = { ok: false, status: 429, code: "TOO_MANY_REQUESTS", message: "Too many requests. Please try again in a few minutes." };
export const registrationAvailable = fallbackAvailable;

async function countWithin(key: string): Promise<number> {
  const [count] = await upstash([["INCR", key], ["EXPIRE", key, WINDOW, "NX"]]);
  return Number(count);
}

async function emailCode(email: string, send: Send): Promise<RegistrationResult> {
  const k = keys(email);
  if (await countWithin(k.sends) > CODES_PER_EMAIL) return tooMany;
  const otp = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await upstash([["SET", k.code, sha256(`${email}:${otp}`), "EX", CODE_TTL], ["DEL", k.tries]]);
  await send({ email, otp, type: "email-verification" });
  return { ok: true };
}

/** "Create account": hold the registration in Upstash and email a verification code. */
export async function startRegistration(
  member: { name: string; email: string; phone: string | null; password: string },
  request: { ip: string | null; source: string },
  send: Send,
): Promise<RegistrationResult> {
  if (request.ip && await countWithin(`${PREFIX}starts:${sha256(request.ip)}`) > STARTS_PER_IP) return tooMany;
  const pending: VerifiedRegistration = {
    name: member.name,
    email: member.email,
    phone: member.phone,
    passwordHash: await hashPassword(member.password),
    registrationIp: request.ip,
    guideEmailsSource: request.source,
    consentAt: Date.now(),
  };
  // A new "Create account" for the same email replaces the earlier one.
  await upstash([["SET", keys(member.email).pending, JSON.stringify(pending), "EX", PENDING_TTL]]);
  return emailCode(member.email, send);
}

/** "Resend code" while a registration is waiting. */
export async function resendRegistrationCode(email: string, send: Send): Promise<RegistrationResult> {
  const [pending] = await upstash([["EXISTS", keys(email).pending]]);
  if (Number(pending) !== 1) {
    return { ok: false, status: 404, code: "REGISTRATION_EXPIRED", message: "Your registration expired. Please create your account again." };
  }
  return emailCode(email, send);
}

/**
 * "Verify and continue": the waiting registration if the code (and the password typed at
 * "Create account") match, else null. It stays in Upstash until finishRegistration, so a
 * Neon error during account creation can simply be retried.
 */
export async function checkRegistrationCode(email: string, otp: string, password: string): Promise<VerifiedRegistration | null> {
  if (!/^\d{6}$/.test(otp)) return null;
  const k = keys(email);
  const [stored, tries, , raw] = await upstash([["GET", k.code], ["INCR", k.tries], ["EXPIRE", k.tries, CODE_TTL, "NX"], ["GET", k.pending]]);
  if (typeof stored !== "string" || typeof raw !== "string") return null;
  if (Number(tries) > CODE_ATTEMPTS) {
    await upstash([["DEL", k.code]]);
    return null;
  }
  const expected = Buffer.from(stored, "hex");
  const actual = Buffer.from(sha256(`${email}:${otp}`), "hex");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  const pending = JSON.parse(raw) as VerifiedRegistration;
  if (pending.email !== email || !await verifyPassword({ hash: pending.passwordHash, password })) return null;
  return pending;
}

/** Removes the Upstash registration once the member exists in Neon. */
export async function finishRegistration(email: string): Promise<void> {
  const k = keys(email);
  await upstash([["DEL", k.pending], ["DEL", k.code], ["DEL", k.tries]]);
}

/** True for the first failure alert about this email within an hour (so an outage sends one email, not many). */
export async function firstFailureAlert(email: string): Promise<boolean> {
  try {
    const [result] = await upstash([["SET", `${PREFIX}alerted:${sha256(email)}`, "1", "EX", 60 * 60, "NX"]]);
    return result === "OK";
  } catch {
    return true;
  }
}
