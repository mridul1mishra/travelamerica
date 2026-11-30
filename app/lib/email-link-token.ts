import { createHmac, timingSafeEqual } from "crypto";

// Signed tokens for links in member emails (content/emails/nurturing/README.md, "Merge fields"):
// one token per email, carrying the member ID, the email ID and an expiry. The planning guide
// link (/email/guide/[token]) honours the expiry; pages that only record an answer may choose
// to ignore it. Tokens are signed with a key derived only for email links, so an unsubscribe
// token (app/lib/unsubscribeToken.ts) can never be used as one, or the other way round.
//
// Format, kept short for email links: memberId.emailId.expiryDay.signature
//   expiryDay  the last valid day (UTC), as days since 1970 in base 36 (e.g. "fs4")
//   signature  HMAC-SHA256 of the first three parts, cut to 96 bits (16 base64url characters)
// With a 32-character member ID a token is about 56 characters.

export const EMAIL_LINK_TTL_SECONDS = 60 * 60 * 24 * 30;
const DAY = 60 * 60 * 24;
const SIGNATURE_BYTES = 12;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const DAY_PATTERN = /^[0-9a-z]{1,8}$/;

export type EmailLinkClaims = { memberId: string; emailId: string; expiresAt: number };
export type EmailLinkResult =
  | { status: "valid"; claims: EmailLinkClaims }
  | { status: "expired"; claims: EmailLinkClaims }
  | { status: "invalid" };

function signingKey(env: NodeJS.ProcessEnv): Buffer {
  const base = env.EMAIL_LINK_SECRET ?? env.BETTER_AUTH_SECRET;
  if (!base || base.trim().length < 32) {
    throw new Error("EMAIL_LINK_SECRET (or BETTER_AUTH_SECRET) must be at least 32 characters");
  }
  return createHmac("sha256", base).update("travelsamericas/email-link/v1").digest();
}

function sign(body: string, env: NodeJS.ProcessEnv): string {
  return createHmac("sha256", signingKey(env)).update(body).digest().subarray(0, SIGNATURE_BYTES).toString("base64url");
}

const nowSeconds = () => Math.floor(Date.now() / 1000);
/** A link is valid to the end (23:59:59 UTC) of its expiry day. */
const endOfDay = (day: number) => day * DAY + DAY - 1;

export function createEmailLinkToken(
  memberId: string,
  emailId: string,
  { now = nowSeconds(), ttlSeconds = EMAIL_LINK_TTL_SECONDS, env = process.env }:
    { now?: number; ttlSeconds?: number; env?: NodeJS.ProcessEnv } = {},
): string {
  if (!ID_PATTERN.test(memberId) || !ID_PATTERN.test(emailId)) throw new Error("Invalid email link IDs");
  const body = `${memberId}.${emailId}.${Math.floor((now + ttlSeconds) / DAY).toString(36)}`;
  return `${body}.${sign(body, env)}`;
}

/** Never throws for bad input: anything unsigned, malformed or tampered with is "invalid". */
export function readEmailLinkToken(
  token: string,
  { now = nowSeconds(), env = process.env }: { now?: number; env?: NodeJS.ProcessEnv } = {},
): EmailLinkResult {
  if (typeof token !== "string" || token.length > 160) return { status: "invalid" };
  const parts = token.split(".");
  if (parts.length !== 4) return { status: "invalid" };
  const [memberId, emailId, day, signature] = parts;
  if (!ID_PATTERN.test(memberId) || !ID_PATTERN.test(emailId) || !DAY_PATTERN.test(day)) return { status: "invalid" };

  const expected = Buffer.from(sign(`${memberId}.${emailId}.${day}`, env));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return { status: "invalid" };

  const claims = { memberId, emailId, expiresAt: endOfDay(parseInt(day, 36)) };
  return now > claims.expiresAt ? { status: "expired", claims } : { status: "valid", claims };
}
