import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

const W = await loadTypescriptModule("../../app/lib/nurture/welcome-series.ts", { resolveImports: true });
const D = await loadTypescriptModule("../../app/lib/nurture/drafts.ts");
const DAY = 86_400_000;
const start = new Date("2027-01-04T14:00:00Z");
const at = (days, mins = 0) => new Date(start.getTime() + days * DAY + mins * 60_000);
const member = ({ sends = {}, clicks = [] } = {}) => ({
  welcomeAt: start,
  sends: new Map(Object.entries({ O0: 0, ...sends }).map(([id, d]) => [id, at(d)])),
  clicks: clicks.map(([email, page, day, mins = 0]) => ({ email, page, at: at(day, mins) })),
});

test("emails 2, 3 and 4 go out on days 2, 5 and 9, one a day", () => {
  assert.equal(W.nextSeriesEmail(member(), at(1)), null);
  assert.equal(W.nextSeriesEmail(member(), at(2)), "W2");
  assert.equal(W.nextSeriesEmail(member({ sends: { W2: 2 } }), at(4)), null);
  assert.equal(W.nextSeriesEmail(member({ sends: { W2: 2 } }), at(5)), "W3");
  assert.equal(W.nextSeriesEmail(member({ sends: { W2: 2, W3: 5 } }), at(8)), null);
  assert.equal(W.nextSeriesEmail(member({ sends: { W2: 2, W3: 5 } }), at(9)), "W4");
  assert.equal(W.nextSeriesEmail(member({ sends: { W2: 2, W3a: 5, W4: 9 } }), at(40)), null, "the series ends after email 4");
});

test("the clicked version goes to members who clicked the email before; scanner clicks don't count", () => {
  assert.equal(W.nextSeriesEmail(member({ clicks: [["O0", "/destination/la", 0, 30]] }), at(2)), "W2a");
  assert.equal(W.nextSeriesEmail(member({ clicks: [["O0", "/destination/la", 0, 1]] }), at(2)), "W2", "a click within 2 minutes is a mail scanner");
  assert.equal(W.nextSeriesEmail(member({ sends: { W2: 2 }, clicks: [["W2", "/destination/nyc/hotel", 3]] }), at(5)), "W3a");
  assert.equal(W.nextSeriesEmail(member({ sends: { W2a: 2 }, clicks: [["W2a", "/destination/nyc", 2, 60]] }), at(5)), "W3a");
  // Email 3's version depends on email 2 only: an old welcome click doesn't count.
  assert.equal(W.nextSeriesEmail(member({ sends: { W2: 2 }, clicks: [["O0", "/destination/la", 0, 30]] }), at(5)), "W3");
});

test("members who joined before the series get email 2 straight away and never a second welcome", () => {
  const old = { welcomeAt: new Date("2026-06-01T00:00:00Z"), sends: new Map([["O1", new Date("2026-06-03T00:00:00Z")]]), clicks: [] };
  assert.equal(W.nextSeriesEmail(old, new Date("2027-01-05T14:00:00Z")), "W2");
  const veryOld = { welcomeAt: new Date("2026-03-01T00:00:00Z"), sends: new Map(), clicks: [{ email: "drip-3", page: "/destination/nyc", at: new Date("2026-03-10T00:00:00Z") }] };
  assert.equal(W.nextSeriesEmail(veryOld, new Date("2027-01-05T14:00:00Z")), "W2a", "any earlier click counts for email 2");
});

test("the lead city: what the member told us, else their clicks, else their sign-up box", () => {
  const c = (page) => ({ email: "W2a", page, at: start });
  assert.equal(W.leadCity("orlando", [c("/destination/la/hotel")], "la-things-to-do"), "orlando");
  assert.equal(W.leadCity(null, [c("/destination/la"), c("/destination/nyc/hotel")], null), "nyc", "hotel pages count double");
  assert.equal(W.leadCity("not-sure", [], "lasvegas-register"), "lasvegas");
  assert.equal(W.leadCity(null, [], "la-metro-safety-checklist"), "la");
  assert.equal(W.leadCity(null, [], "best-areas-to-stay"), "nyc", "unprefixed boxes are NYC pages");
  assert.equal(W.leadCity(null, [], "register"), null);
  assert.equal(W.leadCity(null, [c("/profile")], null), null);
});

test("every version the series can send exists in welcome-series.md and renders with real links", () => {
  const drafts = D.parseDrafts(readFileSync(new URL("../../content/emails/nurturing/welcome-series.md", import.meta.url), "utf8"));
  const key = (e) => (e.variant ? `${e.id}|${e.variant}` : e.id);
  const have = new Set(drafts.map(key));
  const variants = [...Object.values(W.SERIES_VARIANT), W.CITY_NOT_KNOWN];
  for (const s of W.SERIES_STEPS) {
    assert.ok(have.has(s.id), s.id);
    for (const v of variants) assert.ok(have.has(`${s.id}a|${v}`), `${s.id}a|${v}`);
  }
  for (const e of drafts) {
    const out = D.renderDraft(e, { base: "https://www.travelsamericas.com", token: "m.W2.1.s", firstName: "Ana", city: { name: "New York", path: "nyc" },
      tripStart: null, anchoredT30: false, logoUrl: "x", postalAddress: "", unsubscribeUrl: "https://www.travelsamericas.com/u", manageUrl: "https://www.travelsamericas.com/profile" });
    assert.doesNotMatch(out.html, /\{\{|TEST-TOKEN/, key(e));
    assert.ok(e.subject && e.preview, `${key(e)} has a subject and preview`);
    for (const [, href] of out.html.matchAll(/href="([^"]+)"/g)) assert.match(href, /^https:\/\/www\.travelsamericas\.com\//, `${key(e)}: ${href}`);
    for (const [, href, label] of out.html.matchAll(/href="([^"]+)"[^>]*border-radius:999px[^>]*>([^<]+)</g)) assert.match(href, /\/email\/answer\//, `${key(e)}: "${label}"`);
  }
});
