import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

process.env.KV_REST_API_URL = "https://upstash.example.test";
process.env.KV_REST_API_TOKEN = "test-token";
const fb = await loadTypescriptModule("../../app/lib/auth-fallback.ts", { resolveImports: true, omitServerOnly: true });

// Fake Upstash REST pipeline backed by a Map.
const store = new Map();
globalThis.fetch = async (_url, init) => new Response(JSON.stringify(JSON.parse(init.body).map(([cmd, key, ...rest]) => {
  if (cmd === "GET") return { result: store.get(key) ?? null };
  if (cmd === "SET") { store.set(key, rest[0]); return { result: "OK" }; }
  if (cmd === "DEL") { const had = store.delete(key); return { result: had ? 1 : 0 }; }
  if (cmd === "INCR") { const n = Number(store.get(key) ?? 0) + 1; store.set(key, String(n)); return { result: n }; }
  return { result: 1 };
})));

let lastCode = "";
const sendEmail = async ({ otp }) => { lastCode = otp; };
const cookieFor = token => `other=1; ${fb.FALLBACK_COOKIE}=${token}`;

test("a code sent through Upstash signs the member in, once", async () => {
  assert.deepEqual(await fb.sendFallbackCode("Member@Example.test", "1.2.3.4", sendEmail), { ok: true });
  assert.match(lastCode, /^\d{6}$/);
  const signedIn = await fb.verifyFallbackCode("member@example.test", lastCode);
  assert.ok(signedIn);
  const member = await fb.readFallbackSession(cookieFor(signedIn.token));
  assert.equal(member.email, "member@example.test");
  assert.match(member.id, /^fallback_[0-9a-f]{24}$/);
  assert.equal(await fb.verifyFallbackCode("member@example.test", lastCode), null, "codes are single use");
  await fb.deleteFallbackSession(cookieFor(signedIn.token));
  assert.equal(await fb.readFallbackSession(cookieFor(signedIn.token)), null, "sign-out ends it");
});

test("three wrong guesses burn the code", async () => {
  await fb.sendFallbackCode("guess@example.test", null, sendEmail);
  const wrong = lastCode === "000000" ? "111111" : "000000";
  for (let i = 0; i < 3; i++) assert.equal(await fb.verifyFallbackCode("guess@example.test", wrong), null);
  assert.equal(await fb.verifyFallbackCode("guess@example.test", lastCode), null);
});

test("code requests are limited per email", async () => {
  for (let i = 0; i < 3; i++) assert.equal((await fb.sendFallbackCode("limit@example.test", null, sendEmail)).ok, true);
  assert.equal((await fb.sendFallbackCode("limit@example.test", null, sendEmail)).status, 429);
});

test("bad or missing cookies are not signed in", async () => {
  assert.equal(await fb.readFallbackSession(null), null);
  assert.equal(await fb.readFallbackSession(`${fb.FALLBACK_COOKIE}=short`), null);
  assert.equal(await fb.readFallbackSession(cookieFor("x".repeat(43))), null);
});
