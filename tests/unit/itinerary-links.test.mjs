import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

// 3-day itinerary PDFs: personal 30-day links in the welcome email, city chosen from the guide box.
process.env.EMAIL_LINK_SECRET = "itinerary-link-test-secret-with-at-least-32-characters";
process.env.UNSUBSCRIBE_SECRET ??= "unsubscribe-test-secret-with-at-least-32-characters-x";
process.env.BETTER_AUTH_SECRET ??= "auth-test-secret-with-at-least-32-characters-1234567";
const { guideSourceFor, cityForSource, checklistForSource, guideSourceFromRegisterUrl, cityHotelsPathFor } = await loadTypescriptModule("../../app/lib/guide-source.ts");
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
  assert.equal(isItineraryCity("lasvegas"), true);
  assert.equal(isItineraryCity("la"), true);
  assert.equal(isItineraryCity("miami"), false);
  assert.deepEqual(Object.keys(ITINERARIES).sort(), ["la", "lasvegas", "nyc", "orlando"]);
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
// The button link, without the email-click tag (?ta=..., app/lib/email-click.ts) that the site strips on arrival.
const buttonLink = (html) => html.match(/<a href="([^"]+)"\s+style="background:#2563eb/)[1].replace(/[?&]ta=[^&#]*/, "");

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
  assert.equal(cityForSource("lasvegas-safety-guide"), "lasvegas", "'lasvegas-' is not 'la-'");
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

test("Las Vegas boxes send a lasvegas- source that never mixes with LA", () => {
  assert.equal(guideSourceFor("solo-itinerary", "Las Vegas"), "lasvegas-solo-itinerary");
  assert.equal(guideSourceFor("lasvegas-things-to-do", "Las Vegas"), "lasvegas-things-to-do");
  for (const s of ["lasvegas-solo-itinerary", "lasvegas-solo-trip-to-lasvegas", "lasvegas-best-areas-to-stay", "lasvegas-things-to-do"]) {
    assert.equal(cityForSource(s), "lasvegas", s);
    assert.equal(checklistForSource(s), null, s);
  }
  assert.equal(cityForSource("la-solo-itinerary"), "la");
  assert.equal(checklistForSource("lasvegas-safety-checklist"), null, "Las Vegas has no checklist: never the NYC one");
  assert.equal(cityForSource("safety-guide"), "nyc", "unprefixed hotel sources are unchanged");
});

test("Las Vegas signups get the Las Vegas email with a personal Las Vegas link and only Las Vegas guide links", async () => {
  for (const source of ["lasvegas-solo-itinerary", "lasvegas-solo-trip-to-lasvegas", "lasvegas-best-areas-to-stay", "lasvegas-things-to-do"]) {
    const email = await capturedEmail(source, "member_lv1");
    assert.equal(email.subject, "Your Las Vegas planning pack is ready", source);
    assert.doesNotMatch(email.html_body, /NYC|New York|Los Angeles|Orlando|Empire State|safety-guide/, source);
    const link = buttonLink(email.html_body);
    assert.match(link, /^https:\/\/www\.travelsamericas\.com\/email\/itinerary\//);
    assert.equal(itineraryForEmailId(readEmailLinkToken(link.split("/email/itinerary/")[1]).claims.emailId), "lasvegas");
    const links = [...email.html_body.matchAll(/href="https:\/\/www\.travelsamericas\.com(\/destination\/[^"]+)"/g)].map((m) => m[1]);
    assert.ok(links.length >= 3 && links.every((l) => l.startsWith("/destination/lasvegas/")), `${source}: ${links}`);
  }
});

test("without a member ID the Las Vegas button points to the Las Vegas sign-in page", async () => {
  const email = await capturedEmail("lasvegas-things-to-do");
  assert.equal(buttonLink(email.html_body), "https://www.travelsamericas.com/guides/lasvegas");
});

test("sign-ups without a guide box get the welcome email for the city they came from", async () => {
  const reg = (q) => guideSourceFromRegisterUrl(`https://www.travelsamericas.com/register?${q}`);
  const next = (path) => reg(new URLSearchParams({ next: path }).toString());
  // Hotel pages (rating and price buttons) and the menu on city pages send ?next=/destination/<city>/hotel...
  assert.equal(next("/destination/la/hotel/42"), "la-register");
  assert.equal(next("/destination/la/hotel"), "la-register");
  assert.equal(next("/destination/lasvegas/hotel/7?from=safety-guide"), "lasvegas-register");
  assert.equal(next("/destination/orlando/hotel"), "orlando-register");
  assert.equal(next("/destination/nyc/hotel/3"), "register", "NYC is unchanged");
  // Itinerary and checklist sign-in pages.
  assert.equal(next("/guides/la"), "la-register");
  assert.equal(next("/guides/lasvegas"), "lasvegas-register");
  assert.equal(next("/guides/checklists/la"), "la-checklist-register");
  assert.equal(next("/guides/checklists/nyc"), "checklist-register");
  for (const other of ["/profile", "/destination/la/things-to-do", "/destination/lahotel", "/destination/la/hotelx", "/guides/la/pdf", "https://evil.example/destination/la/hotel"]) {
    assert.equal(next(other), "register", other);
  }
  // A guide box source always wins; a bad one is ignored, as before.
  assert.equal(reg("source=lasvegas-things-to-do&next=%2Fdestination%2Fla%2Fhotel"), "lasvegas-things-to-do");
  assert.equal(reg("source=%3Cscript%3E&next=%2Fdestination%2Fla%2Fhotel"), "register");
  assert.equal(guideSourceFromRegisterUrl(null), "register");
  assert.equal(guideSourceFromRegisterUrl("not a url"), "register");

  // Each of those sources gets the right welcome email.
  assert.equal(cityForSource("la-register"), "la");
  assert.equal(cityForSource("lasvegas-register"), "lasvegas");
  assert.equal(checklistForSource("la-checklist-register"), "la");
  assert.equal(checklistForSource("checklist-register"), "nyc");
  assert.equal((await capturedEmail("la-register", "member_r1")).subject, "Your Los Angeles planning pack is ready");
  assert.equal((await capturedEmail("lasvegas-register", "member_r2")).subject, "Your Las Vegas planning pack is ready");
  assert.equal((await capturedEmail("la-checklist-register", "member_r3")).subject, "Your LA safety checklist is ready");
});

test("the menu on a city page returns to that city's hotels", () => {
  assert.equal(cityHotelsPathFor("/destination/la/things-to-do"), "/destination/la/hotel");
  assert.equal(cityHotelsPathFor("/destination/lasvegas"), "/destination/lasvegas/hotel");
  assert.equal(cityHotelsPathFor("/destination/nyc/nyc-safety-guide"), "/destination/nyc/hotel");
  for (const p of ["/", "/profile", "/destination/lahotel", null, undefined]) assert.equal(cityHotelsPathFor(p), undefined, String(p));
});

test("sign-ups from every city get the follow-up emails (the welcome series covers all four cities)", async () => {
  const { getsFollowUpEmails } = await loadTypescriptModule("../../app/lib/guide-source.ts");
  for (const s of ["best-areas-to-stay", "register", "nyc-safety-guide-hero-checklist", "nyc-subway-map-checklist", "neighborhood-guide", "", null]) {
    assert.equal(getsFollowUpEmails(s), true, String(s));
  }
  for (const s of ["la-things-to-do", "la-metro-safety-checklist", "la-register"]) assert.equal(getsFollowUpEmails(s), true, s);
  for (const s of ["orlando-best-areas-to-stay", "orlando-register", "lasvegas-safe-at-night", "lasvegas-register"]) {
    assert.equal(getsFollowUpEmails(s), true, s);
  }
});
