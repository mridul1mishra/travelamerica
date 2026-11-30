import { createHmac, timingSafeEqual } from "crypto";

// Signed tokens for links in member emails (content/emails/nurturing/README.md, "Merge fields"):
// one token per email, carrying the member ID, the email ID and an expiry. The planning guide
// link (/email/guide/[token]) honours the expiry; pages that only record an answer may choose
// to ignore it. Tokens are signed with a key derived only for email links, so an unsubscribe
// token (app/lib/unsubscribeToken.ts) can never be used as one, or the other way round.

export const EMAIL_LINK_TTL_SECONDS = 60 * 60 * 24 * 30;
const MAX_TOKEN_LENGTH = 512;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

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

function sign(payload: string, env: NodeJS.ProcessEnv): string {
  return createHmac("sha256", signingKey(env)).update(payload).digest("base64url");
}

const nowSeconds = () => Math.floor(Date.now() / 1000);

export function createEmailLinkToken(
  memberId: string,
  emailId: string,
  { now = nowSeconds(), ttlSeconds = EMAIL_LINK_TTL_SECONDS, env = process.env }:
    { now?: number; ttlSeconds?: number; env?: NodeJS.ProcessEnv } = {},
): string {
  if (!ID_PATTERN.test(memberId) || !ID_PATTERN.test(emailId)) throw new Error("Invalid email link IDs");
  const payload = Buffer.from(JSON.stringify({ v: 1, m: memberId, e: emailId, x: now + ttlSeconds })).toString("base64url");
  return `${payload}.${sign(payload, env)}`;
}

/** Never throws for bad input: anything unsigned, malformed or tampered with is "invalid". */
export function readEmailLinkToken(
  token: string,
  { now = nowSeconds(), env = process.env }: { now?: number; env?: NodeJS.ProcessEnv } = {},
): EmailLinkResult {
  if (typeof token !== "string" || token.length > MAX_TOKEN_LENGTH) return { status: "invalid" };
  const [payload, supplied, extra] = token.split(".");
  if (!payload || !supplied || extra !== undefined) return { status: "invalid" };

  const expected = Buffer.from(sign(payload, env));
  const given = Buffer.from(supplied);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return { status: "invalid" };

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<string, unknown>;
    if (data.v !== 1 || typeof data.m !== "string" || typeof data.e !== "string" || typeof data.x !== "number") {
      return { status: "invalid" };
    }
    if (!ID_PATTERN.test(data.m) || !ID_PATTERN.test(data.e) || !Number.isInteger(data.x)) return { status: "invalid" };
    const claims = { memberId: data.m, emailId: data.e, expiresAt: data.x };
    return data.x < now ? { status: "expired", claims } : { status: "valid", claims };
  } catch {
    return { status: "invalid" };
  }
}
