import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

// Safety checklist boxes send the checklist they promise, never an itinerary (app/lib/guide-source.ts).
process.env.EMAIL_LINK_SECRET = "checklist-link-test-secret-with-at-least-32-characters";
process.env.UNSUBSCRIBE_SECRET ??= "unsubscribe-test-secret-with-at-least-32-characters-x";
process.env.BETTER_AUTH_SECRET ??= "auth-test-secret-with-at-least-32-characters-1234567";

const { guideSourceFor, checklistForSource } = await loadTypescriptModule("../../app/lib/guide-source.ts");
const { checklistLinkPath, checklistForEmailId } = await loadTypescriptModule("../../app/lib/checklists.ts", { resolveImports: true });
const { itineraryForEmailId } = await loadTypescriptModule("../../app/lib/itineraries.ts", { resolveImports: true });
const { readEmailLinkToken } = await loadTypescriptModule("../../app/lib/email-link-token.ts");
const { sendWelcomeEmail } = await loadTypescriptModule("../../app/lib/guide-emails.ts", { resolveImports: true });
const { orderGuides } = await loadTypescriptModule("../../app/lib/member-guides.ts");

test("checklist boxes ask for a checklist; every other box asks for an itinerary", () => {
  for (const s of ["nyc-safety-guide-hero-checklist", "nyc-safety-guide-checklist", "nyc-subway-safety-checklist",
    "nyc-subway-safety-hero-checklist", "nyc-female-solo-guide-checklist", "nyc-female-solo-guide-hero-checklist"]) {
    assert.equal(checklistForSource(s), "nyc", s);
  }
  for (const s of ["la-safety-guide-hero-checklist", "la-metro-safety-hero-checklist", "la-safe-at-night-checklist", "la-female-solo-guide-hero-checklist"]) {
    assert.equal(checklistForSource(s), "la", s);
  }
  for (const s of ["best-time-to-visit", "nyc-safety-guide", "orlando-safety-guide", "register", "", null]) {
    assert.equal(checklistForSource(s), null, String(s));
  }
});

test("LA boxes send an la- source, so an LA signup is never treated as NYC", () => {
  assert.equal(guideSourceFor("safety-guide-checklist", "LA"), "la-safety-guide-checklist");
  assert.equal(guideSourceFor("la-metro-safety-hero-checklist", "LA"), "la-metro-safety-hero-checklist");
  assert.equal(guideSourceFor("nyc-safety-guide-checklist", "NYC"), "nyc-safety-guide-checklist");
  assert.equal(guideSourceFor("best-areas-to-stay", "Orlando"), "orlando-best-areas-to-stay");
});

test("a personal checklist link opens its own city's checklist and is not an itinerary link", () => {
  const now = Date.UTC(2026, 11, 7) / 1000;
  const token = checklistLinkPath("member_1", "la", { now }).split("/email/checklist/")[1];
  const result = readEmailLinkToken(token, { now });
  assert.equal(result.status, "valid");
  assert.equal(checklistForEmailId(result.claims.emailId), "la");
  assert.equal(itineraryForEmailId(result.claims.emailId), null);
  assert.equal(readEmailLinkToken(token, { now: now + 31 * 86400 }).status, "expired");
});

async function capturedEmail(source, memberId) {
  process.env.SMTP2GO_API_KEY = "test-key";
  process.env.SMTP2GO_FROM_EMAIL = "guides@example.test";
  const sent = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => { sent.push(JSON.parse(init.body)); return new Response(JSON.stringify({ data: { succeeded: 1, failed: 0 } })); };
  try { assert.equal(await sendWelcomeEmail("member@example.test", source, memberId), true); }
  finally { globalThis.fetch = realFetch; }
  return sent[0];
}
const buttonLink = (html) => html.match(/<a href="([^"]+)"\s+style="background:#2563eb/)[1];

test("NYC checklist signups get the NYC checklist only, with a personal link", async () => {
  const email = await capturedEmail("nyc-subway-safety-hero-checklist", "member_456");
  assert.equal(email.subject, "Your NYC safety checklist is ready");
  assert.doesNotMatch(email.html_body, /itinerary/i, "no itinerary anywhere in the email");
  const link = buttonLink(email.html_body);
  assert.match(link, /^https:\/\/www\.travelsamericas\.com\/email\/checklist\//);
  assert.equal(checklistForEmailId(readEmailLinkToken(link.split("/email/checklist/")[1]).claims.emailId), "nyc");
  assert.match(email.html_body, /download your checklist any time/);
  assert.match(email.html_body, /subway-safety-guide/, "subway box leads with the subway guide");
});

test("LA checklist signups get the LA checklist and only LA guides", async () => {
  const email = await capturedEmail("la-female-solo-guide-hero-checklist", "member_789");
  assert.equal(email.subject, "Your LA safety checklist is ready");
  assert.doesNotMatch(email.html_body, /itinerary|\/destination\/nyc\/|NYC/i);
  assert.match(email.html_body, /la-female-solo-travel-guide/);
  assert.equal(checklistForEmailId(readEmailLinkToken(buttonLink(email.html_body).split("/email/checklist/")[1]).claims.emailId), "la");
});

test("without a member ID the checklist button points to the members-only checklist", async () => {
  const email = await capturedEmail("la-safety-guide-hero-checklist");
  assert.equal(buttonLink(email.html_body), "https://www.travelsamericas.com/guides/checklists/la");
});

test("the member home shows the checklist they asked for as sent to them", () => {
  const ids = ({ top, more }) => [top.map((g) => `${g.id}:${g.tag ?? ""}`), more.map((g) => g.id)];
  assert.deepEqual(ids(orderGuides("safety-checklist-la", null))[0], ["safety-checklist-la:sent"]);
  assert.deepEqual(ids(orderGuides("safety-checklist-nyc", "nyc"))[0], ["safety-checklist-nyc:sent", "itinerary-nyc:trip"]);
  assert.deepEqual(ids(orderGuides("nyc", null))[0], ["itinerary-nyc:sent"], "itinerary signups unchanged");
});
