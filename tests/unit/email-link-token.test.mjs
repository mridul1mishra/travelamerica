import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

const { createEmailLinkToken, readEmailLinkToken, EMAIL_LINK_TTL_SECONDS } =
  await loadTypescriptModule("../../app/lib/email-link-token.ts");
const { createUnsubscribeToken } = await loadTypescriptModule("../../app/lib/unsubscribeToken.ts");

const env = { EMAIL_LINK_SECRET: "e".repeat(40) };
const now = 1_800_000_000;
const DAY = 86_400;
const memberId = "Xq3k9TzR2mLp8VwYb4NcHf7JsDe1Ga6U"; // better-auth IDs are 32 characters
const lastSecond = Math.floor((now + EMAIL_LINK_TTL_SECONDS) / DAY) * DAY + DAY - 1;

test("a guide link is short and readable as member, email, expiry day and signature", () => {
  const token = createEmailLinkToken(memberId, "O0", { now, env });
  assert.ok(token.length <= 60, `${token.length} characters`);
  assert.match(token, /^Xq3k9TzR2mLp8VwYb4NcHf7JsDe1Ga6U\.O0\.[0-9a-z]+\.[A-Za-z0-9_-]{16}$/);
  assert.deepEqual(readEmailLinkToken(token, { now: now + 60, env }),
    { status: "valid", claims: { memberId, emailId: "O0", expiresAt: lastSecond } });
});

test("links work for 30 days, to the end of the last day, then expire but still identify the member", () => {
  const token = createEmailLinkToken(memberId, "O0", { now, env });
  assert.equal(readEmailLinkToken(token, { now: lastSecond, env }).status, "valid");
  const result = readEmailLinkToken(token, { now: lastSecond + 1, env });
  assert.equal(result.status, "expired");
  assert.equal(result.claims.memberId, memberId);
  assert.ok(lastSecond - now >= EMAIL_LINK_TTL_SECONDS && lastSecond - now < EMAIL_LINK_TTL_SECONDS + DAY);
});

test("tampered, truncated, foreign and oversized tokens are invalid", () => {
  const token = createEmailLinkToken(memberId, "O0", { now, env });
  const [m, e, day, signature] = token.split(".");
  const later = (parseInt(day, 36) + 365).toString(36);
  for (const bad of ["", "abc", `${m}.${e}.${day}`, `${m}.${e}.${day}.`, `${token}.extra`,
    `someone_else.${e}.${day}.${signature}`, `${m}.O1.${day}.${signature}`, `${m}.${e}.${later}.${signature}`,
    `${m}.${e}.${day}.${signature.slice(0, -1)}`, `${m}.${e}.${day.toUpperCase()}X.${signature}`, "x".repeat(600)]) {
    assert.deepEqual(readEmailLinkToken(bad, { now, env }), { status: "invalid" }, bad.slice(0, 40));
  }
  assert.deepEqual(readEmailLinkToken(token, { now, env: { EMAIL_LINK_SECRET: "f".repeat(40) } }), { status: "invalid" });
});

test("an unsubscribe token is never accepted as a guide link", () => {
  const previous = process.env.UNSUBSCRIBE_SECRET;
  process.env.UNSUBSCRIBE_SECRET = env.EMAIL_LINK_SECRET;
  try {
    assert.deepEqual(readEmailLinkToken(createUnsubscribeToken("a@example.com"), { now, env }), { status: "invalid" });
  } finally {
    if (previous === undefined) delete process.env.UNSUBSCRIBE_SECRET; else process.env.UNSUBSCRIBE_SECRET = previous;
  }
});

test("falls back to a key derived from BETTER_AUTH_SECRET and refuses short secrets or odd IDs", () => {
  const authEnv = { BETTER_AUTH_SECRET: "b".repeat(40) };
  assert.equal(readEmailLinkToken(createEmailLinkToken("m1", "O0", { now, env: authEnv }), { now, env: authEnv }).status, "valid");
  assert.throws(() => createEmailLinkToken("m1", "O0", { now, env: { EMAIL_LINK_SECRET: "short" } }));
  assert.throws(() => createEmailLinkToken("bad.id", "O0", { now, env }));
});
