import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

// 3-day itinerary PDFs: personal 30-day links in the welcome email, city chosen from the guide box.
process.env.EMAIL_LINK_SECRET = "itinerary-link-test-secret-with-at-least-32-characters";
process.env.UNSUBSCRIBE_SECRET ??= "unsubscribe-test-secret-with-at-least-32-characters-x";
process.env.BETTER_AUTH_SECRET ??= "auth-test-secret-with-at-least-32-characters-1234567";
const { guideSourceFor, cityForSource } = await loadTypescriptModule("../../app/lib/guide-source.ts");
const { itineraryLinkPath, itineraryForEmailId, ITINERARIES, isItineraryCity } = await loadTypescriptModule("../../app/lib/itineraries.ts", { resolveImports: true });
const { readEmailLinkToken } = await loadTypescriptModule("../../app/lib/email-link-token.ts");
const { sendWelcomeEmail } = await loadTypescriptModule("../../app/lib/guide-emails.ts", { resolveImports: true });

const DAY = 86400, now = 1_796_400_000;
const tokenOf = (path) => path.replace("/email/itinerary/", "");

test("Orlando guide boxes send an orlando- source; NYC sources are unchanged", () => {
  assert.equal(guideSourceFor("best-areas-to-stay", "Orlando"), "orlando-best-areas-to-stay");
  assert.equal(guideSourceFor("orlando-safety-guide", "Orlando"), "orlando-safety-guide");
  assert.equal(guideSourceFor("best-areas-to-stay", "NYC"), "best-areas-to-stay");
  assert.equal(guideSourceFor("solo-itinerary"), "solo-itinerary");
  assert.equal(cityForSource("orlando-best-areas-to-stay"), "orlando");
  for (const s of ["best-areas-to-stay", "register", "", null, undefined]) assert.equal(cityForSource(s), "nyc");
});

test("a personal itinerary link opens its own city's PDF for 30 days, then expires", () => {
  for (const city of ["nyc", "orlando"]) {
    const token = tokenOf(itineraryLinkPath("member_123", city, { now }));
    const fresh = readEmailLinkToken(token, { now: now + 29 * DAY });
    assert.equal(fresh.status, "valid");
    assert.equal(fresh.claims.memberId, "member_123");
    assert.equal(itineraryForEmailId(fresh.claims.emailId), city);
    assert.equal(readEmailLinkToken(token, { now: now + 31 * DAY }).status, "expired");
  }
});

test("tampered or other-email tokens never open an itinerary", () => {
  const token = tokenOf(itineraryLinkPath("member_123", "nyc", { now }));
  const forged = token.replace(".itin-nyc.", ".itin-orlando.");
  assert.equal(readEmailLinkToken(forged, { now }).status, "invalid");
  assert.equal(itineraryForEmailId("O0"), null, "the planning guide link is not an itinerary link");
  assert.equal(isItineraryCity("lasvegas"), false);
  assert.equal(isItineraryCity("la"), true);
  assert.deepEqual(Object.keys(ITINERARIES).sort(), ["la", "nyc", "orlando"]);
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

test("Orlando signups get the Orlando email with a personal Orlando link", async () => {
  const email = await capturedEmail("orlando-best-areas-to-stay", "member_123");
  assert.match(email.subject, /Orlando/);
  assert.doesNotMatch(email.html_body, /Empire State|NYC itinerary/);
  const link = buttonLink(email.html_body);
  assert.match(link, /^https:\/\/www\.travelsamericas\.com\/email\/itinerary\//);
  const result = readEmailLinkToken(link.split("/email/itinerary/")[1]);
  assert.equal(result.status, "valid");
  assert.equal(itineraryForEmailId(result.claims.emailId), "orlando");
  assert.match(email.html_body, /works for 30 days/);
});

test("NYC signups keep the NYC email, now with a personal NYC link instead of the public PDF", async () => {
  const email = await capturedEmail("nyc-safety-guide", "member_456");
  assert.match(email.subject, /NYC/);
  const link = buttonLink(email.html_body);
  assert.doesNotMatch(link, /\.pdf$/, "no public PDF address");
  assert.equal(itineraryForEmailId(readEmailLinkToken(link.split("/email/itinerary/")[1]).claims.emailId), "nyc");
});

test("without a member ID the button points to the sign-in page for that itinerary", async () => {
  const email = await capturedEmail("orlando-safety-guide");
  assert.equal(buttonLink(email.html_body), "https://www.travelsamericas.com/guides/orlando");
});

test("LA boxes send an la- source; LA signups get the LA itinerary, never NYC", () => {
  assert.equal(guideSourceFor("solo-itinerary", "LA"), "la-solo-itinerary");
  assert.equal(cityForSource("la-solo-itinerary"), "la");
  assert.equal(cityForSource("la-best-areas-to-stay"), "la");
  assert.equal(cityForSource("orlando-solo-itinerary"), "orlando");
  assert.equal(cityForSource("solo-itinerary"), "nyc", "unprefixed sources stay NYC");
  assert.equal(cityForSource("lasvegas-safety-guide"), "nyc", "Las Vegas has no itinerary yet; 'lasvegas' is not 'la-'");
});

test("LA signups get the LA email with a personal LA link and only LA guide links", async () => {
  for (const source of ["la-solo-itinerary", "la-solo-trip-to-la", "la-best-areas-to-stay", "la-things-to-do"]) {
    const email = await capturedEmail(source, "member_la1");
    assert.equal(email.subject, "Your Los Angeles planning pack is ready", source);
    assert.doesNotMatch(email.html_body, /NYC|New York|\/destination\/nyc\/|Orlando|Empire State/, source);
    const link = buttonLink(email.html_body);
    assert.match(link, /^https:\/\/www\.travelsamericas\.com\/email\/itinerary\//);
    assert.equal(itineraryForEmailId(readEmailLinkToken(link.split("/email/itinerary/")[1]).claims.emailId), "la");
    const links = [...email.html_body.matchAll(/href="https:\/\/www\.travelsamericas\.com(\/destination\/[^"]+)"/g)].map((m) => m[1]);
    assert.ok(links.length >= 3 && links.every((l) => l.startsWith("/destination/la/")), `${source}: ${links}`);
  }
});

test("LA checklist signups still get the checklist, not the LA itinerary", async () => {
  const email = await capturedEmail("la-metro-safety-hero-checklist", "member_la2");
  assert.equal(email.subject, "Your LA safety checklist is ready");
  assert.match(buttonLink(email.html_body), /\/email\/checklist\//);
});

test("without a member ID the LA button points to the LA sign-in page", async () => {
  const email = await capturedEmail("la-things-to-do");
  assert.equal(buttonLink(email.html_body), "https://www.travelsamericas.com/guides/la");
});
