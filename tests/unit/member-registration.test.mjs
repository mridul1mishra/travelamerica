import assert from "node:assert/strict";
import test from "node:test";
import { memoryAdapter } from "better-auth/adapters/memory";
import { hashPassword } from "better-auth/crypto";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

process.env.KV_REST_API_URL = "https://upstash.example.test";
process.env.KV_REST_API_TOKEN = "test-token";
const { createMemberAuth, createVerifiedMember } = await loadTypescriptModule("../../app/lib/auth.ts", { resolveImports: true, omitServerOnly: true });
const reg = await loadTypescriptModule("../../app/lib/pending-registration.ts", { resolveImports: true, omitServerOnly: true });

const secret = "isolated-auth-test-secret-with-at-least-32-characters-7b931e2c";
const baseURL = "https://www.travelsamericas.com";
const email = "new.member@example.test";
const password = "A test password 42!";

// Fake Upstash REST pipeline backed by a Map.
const store = new Map();
globalThis.fetch = async (_url, init) => new Response(JSON.stringify(JSON.parse(init.body).map(([cmd, key, ...rest]) => {
  if (cmd === "GET") return { result: store.get(key) ?? null };
  if (cmd === "SET") {
    if (rest.includes("NX") && store.has(key)) return { result: null };
    store.set(key, rest[0]); return { result: "OK" };
  }
  if (cmd === "DEL") return { result: store.delete(key) ? 1 : 0 };
  if (cmd === "EXISTS") return { result: store.has(key) ? 1 : 0 };
  if (cmd === "INCR") { const n = Number(store.get(key) ?? 0) + 1; store.set(key, String(n)); return { result: n }; }
  return { result: 1 };
})));

const sent = [];
const send = async data => { sent.push(data); };
const member = { name: "Morgan Taylor", email, phone: "+12125550123", password };
const request = { ip: "203.0.113.7", source: "nyc-solo-itinerary" };

test("Create account keeps the registration in Upstash and emails a code", async () => {
  assert.deepEqual(await reg.startRegistration(member, request, send), { ok: true });
  assert.equal(sent.at(-1).type, "email-verification");
  const pending = [...store.entries()].find(([k]) => k.includes(":pending:"));
  assert.ok(pending, "registration stored in Upstash");
  assert.ok(!pending[1].includes(password), "password is stored only as a hash");
});

test("wrong code or wrong password does not verify; resend replaces the code", async () => {
  const wrong = sent.at(-1).otp === "000000" ? "111111" : "000000";
  assert.equal(await reg.checkRegistrationCode(email, wrong, password), null);
  assert.equal(await reg.checkRegistrationCode(email, sent.at(-1).otp, "another password"), null);
  assert.deepEqual(await reg.resendRegistrationCode(email, send), { ok: true });
  assert.ok(await reg.checkRegistrationCode(email, sent.at(-1).otp, password));
  assert.equal((await reg.resendRegistrationCode("nobody@example.test", send)).status, 404);
});

test("after verification the member is written to Neon, verified, signed in and gets the guide", async () => {
  const database = { member_user: [], member_session: [], member_account: [], member_verification: [], member_rate_limit: [] };
  const verified = [];
  const auth = createMemberAuth({ secret, baseURL, environment: "production", database: memoryAdapter(database) },
    async () => {}, async () => {}, async userId => { verified.push(userId); });
  const pending = await reg.checkRegistrationCode(email, sent.at(-1).otp, password);
  assert.equal(database.member_user.length, 0, "nothing in Neon before verification");

  const headers = new Headers({ origin: baseURL });
  const result = await createVerifiedMember(pending, password, headers, auth);
  assert.equal(result.status, "created");
  assert.ok(result.cookies.some(c => c.includes("session_token")), "signed in");
  await reg.finishRegistration(email);
  assert.ok(![...store.keys()].some(k => k.includes(":pending:")), "Upstash entry removed");

  const [user] = database.member_user;
  assert.equal(user.email, email);
  assert.equal(user.email_verified, true);
  assert.equal(user.phone, "+12125550123");
  assert.equal(user.registration_ip, "203.0.113.7");
  assert.equal(user.guide_emails_source, "nyc-solo-itinerary");
  assert.deepEqual(verified, [user.id], "welcome guide triggered");

  // The password chosen at "Create account" works for later sign-ins.
  const signIn = await auth.handler(new Request(`${baseURL}/api/auth/sign-in/email`, {
    method: "POST", headers: { origin: baseURL, "content-type": "application/json" }, body: JSON.stringify({ email, password }),
  }));
  assert.equal(signIn.status, 200);

  assert.equal((await createVerifiedMember({ ...pending, passwordHash: await hashPassword(password) }, password, headers, auth)).status, "exists");
});

const { notifyRegistrationFailure } = await loadTypescriptModule("../../app/lib/member-registration-notification.ts", { resolveImports: true, omitServerOnly: true });

test("a failed save emails the owner once per hour with the member's details", async () => {
  const mails = [];
  const fetcher = async (_url, init) => { mails.push(JSON.parse(init.body)); return Response.json({ data: { succeeded: 1, failed: 0 } }); };
  const error = Object.assign(new Error('connect failed for "postgresql://user:secret@host/db"'), { code: "ECONNREFUSED" });
  await notifyRegistrationFailure({ name: "Morgan Taylor", email, phone: null, error }, fetcher, { SMTP2GO_API_KEY: "key" });
  assert.deepEqual(mails[0].to, ["info@travelsamericas.com"]);
  assert.match(mails[0].text_body, /Morgan Taylor/);
  assert.match(mails[0].text_body, new RegExp(email.replace(".", "\\.")));
  assert.match(mails[0].text_body, /ECONNREFUSED/);
  assert.ok(!mails[0].text_body.includes("secret"), "no database credentials in the email");

  assert.equal(await reg.firstFailureAlert("alert@example.test"), true);
  assert.equal(await reg.firstFailureAlert("alert@example.test"), false, "second failure within the hour sends no email");
});
