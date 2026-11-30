import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

const { createEmailLinkToken, readEmailLinkToken, EMAIL_LINK_TTL_SECONDS } =
  await loadTypescriptModule("../../app/lib/email-link-token.ts");
const { createUnsubscribeToken } = await loadTypescriptModule("../../app/lib/unsubscribeToken.ts");

const env = { EMAIL_LINK_SECRET: "e".repeat(40) };
const now = 1_800_000_000;

test("a fresh guide link is valid and carries the member and email IDs", () => {
  const token = createEmailLinkToken("member_42", "O0", { now, env });
  assert.deepEqual(readEmailLinkToken(token, { now: now + 60, env }),
    { status: "valid", claims: { memberId: "member_42", emailId: "O0", expiresAt: now + EMAIL_LINK_TTL_SECONDS } });
});

test("links expire after 30 days but still identify the member", () => {
  const token = createEmailLinkToken("member_42", "O0", { now, env });
  const result = readEmailLinkToken(token, { now: now + EMAIL_LINK_TTL_SECONDS + 1, env });
  assert.equal(result.status, "expired");
  assert.equal(result.claims.memberId, "member_42");
});

test("tampered, truncated, foreign and oversized tokens are invalid", () => {
  const token = createEmailLinkToken("member_42", "O0", { now, env });
  const [payload, signature] = token.split(".");
  const forged = Buffer.from(JSON.stringify({ v: 1, m: "someone_else", e: "O0", x: now + 999 })).toString("base64url");
  for (const bad of ["", "abc", payload, `${payload}.`, `${forged}.${signature}`, `${token}.extra`,
    `${payload}.${signature.slice(0, -2)}`, "x".repeat(600)]) {
    assert.deepEqual(readEmailLinkToken(bad, { now, env }), { status: "invalid" }, bad.slice(0, 30));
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

test("falls back to a key derived from BETTER_AUTH_SECRET and refuses short secrets", () => {
  const authEnv = { BETTER_AUTH_SECRET: "b".repeat(40) };
  assert.equal(readEmailLinkToken(createEmailLinkToken("m1", "O0", { now, env: authEnv }), { now, env: authEnv }).status, "valid");
  assert.throws(() => createEmailLinkToken("m1", "O0", { now, env: { EMAIL_LINK_SECRET: "short" } }));
  assert.throws(() => createEmailLinkToken("bad id!", "O0", { now, env }));
});
