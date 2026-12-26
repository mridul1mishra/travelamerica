import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

// NYC nurturing flow: O1 day 2, O2 day 5, NYC-1..7 monthly, trip-timed emails on time; approved drafts render cleanly.
const S = await loadTypescriptModule("../../app/lib/nurture/schedule.ts");
const D = await loadTypescriptModule("../../app/lib/nurture/drafts.ts");

const DAY = 86_400_000;
const t0 = new Date("2027-01-01T08:00:00Z");
const at = (days) => new Date(t0.getTime() + days * DAY);
const member = (over = {}) => ({ welcomeAt: t0, sends: new Map(), oldDripStep: 2, tripStart: null, ...over });
const sends = (obj) => new Map(Object.entries(obj).map(([k, d]) => [k, at(d)]));

test("onboarding: O1 on day 2, O2 three days later, then NYC-1 a month after O2", () => {
  assert.equal(S.nextEmail(member(), at(1)), null);
  assert.equal(S.nextEmail(member(), at(2)), "O1");
  assert.equal(S.nextEmail(member({ sends: sends({ O1: 2 }) }), at(4)), null);
  assert.equal(S.nextEmail(member({ sends: sends({ O1: 2 }) }), at(5)), "O2");
  assert.equal(S.nextEmail(member({ sends: sends({ O1: 2, O2: 5 }) }), at(20)), null);
  assert.equal(S.nextEmail(member({ sends: sends({ O1: 2, O2: 5 }) }), at(35)), "NYC-1");
});

test("then one library email a month, in order, and never twice", () => {
  const had = { O1: 2, O2: 5, "NYC-1": 35 };
  assert.equal(S.nextEmail(member({ sends: sends(had) }), at(50)), null);
  assert.equal(S.nextEmail(member({ sends: sends(had) }), at(65)), "NYC-2");
  const all = { O1: 2, O2: 5, "NYC-1": 35, "NYC-2": 65, "NYC-3": 95, "NYC-4": 125, "NYC-5": 155, "NYC-6": 185, "NYC-7": 215 };
  assert.equal(S.nextEmail(member({ sends: sends(all) }), at(400)), null, "NYC-8 only goes to members with trip dates");
});

test("at most one email a day", () => {
  assert.equal(S.nextEmail(member({ sends: sends({ O1: 2, O2: 5, "NYC-1": 35 }), tripStart: at(40) }), at(35.2)), null);
});

test("trip dates: the right email at T-30, T-21, T-7, T-2 and day 1", () => {
  const base = { O1: 2, O2: 5 };
  const trip = new Date("2027-04-01T00:00:00Z");
  const day = (iso) => new Date(`${iso}T08:00:00Z`);
  assert.equal(S.nextEmail(member({ sends: sends(base), tripStart: trip }), day("2027-03-02")), "NYC-2");
  assert.equal(S.nextEmail(member({ sends: sends({ ...base, "NYC-2": 60 }), tripStart: trip }), day("2027-03-11")), "NYC-4");
  assert.equal(S.nextEmail(member({ sends: sends({ ...base, "NYC-2": 60, "NYC-4": 69 }), tripStart: trip }), day("2027-03-25")), "NYC-5");
  assert.equal(S.nextEmail(member({ sends: sends({ ...base, "NYC-2": 60, "NYC-4": 69, "NYC-5": 83 }), tripStart: trip }), day("2027-03-30")), "NYC-7");
  assert.equal(S.nextEmail(member({ sends: sends({ ...base, "NYC-2": 60, "NYC-4": 69, "NYC-5": 83, "NYC-7": 88 }), tripStart: trip }), day("2027-04-01")), "NYC-8");
  // Five days out with nothing trip-timed sent yet: the most urgent one (safety), not "where to stay".
  assert.equal(S.nextEmail(member({ sends: sends(base), tripStart: trip }), day("2027-03-27")), "NYC-5");
  // After day 1 the trip is on: no more planning emails.
  assert.equal(S.nextEmail(member({ sends: sends(base), tripStart: trip }), day("2027-04-05")), null);
});

test("members from the old NYC series don't get its topics again", () => {
  const had = S.alreadySent(member({ oldDripStep: 6 }));
  for (const id of ["NYC-1", "NYC-2", "NYC-4", "NYC-7"]) assert.ok(had.has(id), id);
  assert.ok(!had.has("NYC-3") && !had.has("O1"));
  assert.equal(S.alreadySent(member({ oldDripStep: 3 })).has("NYC-2"), true);
  assert.equal(S.alreadySent(member({ oldDripStep: 3 })).has("NYC-1"), false);
  // Old-series member, long registered: starts with O1 at once.
  assert.equal(S.nextEmail(member({ oldDripStep: 6 }), at(60)), "O1");
});

test("every approved NYC email renders with real links, the logo, the address and no placeholders", () => {
  const dir = new URL("../../content/emails/nurturing/", import.meta.url);
  const all = ["onboarding.md", "library-nyc.md"].flatMap((f) => D.parseDrafts(readFileSync(new URL(f, dir), "utf8")));
  const pick = (id, v = "") => all.find((e) => e.id === id && (e.variant || "") === v);
  const ids = [["O1", "NYC"], ["O2", "New York"], ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`NYC-${n}`, ""])];
  for (const [id, v] of ids) {
    const draft = pick(id, v);
    assert.ok(draft, `${id} draft found`);
    const out = D.renderDraft(draft, {
      base: "https://www.travelsamericas.com", token: "m1.NYC-1.abc.sig", firstName: "Ana", city: { name: "New York", path: "nyc" },
      tripStart: "Mar 14", anchoredT30: true, logoUrl: "https://www.travelsamericas.com/email/travels-americas-logo.png",
      postalAddress: "PO Box 1, New York, NY", unsubscribeUrl: "https://www.travelsamericas.com/api/unsubscribe?token=x", manageUrl: "https://www.travelsamericas.com/profile",
    });
    assert.ok(out.subject && !out.subject.includes("TEST"), `${id} subject`);
    assert.doesNotMatch(out.html, /\{\{|TEST-TOKEN|\[TEST\]|Draft for approval/, `${id} has no placeholders or test text`);
    assert.match(out.html, /travels-americas-logo\.png/);
    assert.match(out.html, /PO Box 1, New York, NY/);
    assert.match(out.html, /Hi Ana,/);
    for (const [, href] of out.html.matchAll(/href="([^"]+)"/g)) assert.match(href, /^https:\/\/www\.travelsamericas\.com\//, `${id}: ${href}`);
  }
});

// LA: the same flow with LA-1..LA-8, switched on per city (FOLLOW_UP_CITIES + APPROVED_EMAILS.la).
const laMember = (over = {}) => member({ city: "la", ...over });

test("all ten LA emails are approved", () => {
  assert.deepEqual([...S.APPROVED_EMAILS.la].sort(), ["LA-1", "LA-2", "LA-3", "LA-4", "LA-5", "LA-6", "LA-7", "LA-8", "O1", "O2"]);
});

test("approved LA emails follow the NYC timing with LA IDs, and the old NYC series doesn't count", () => {
  {
    // LA members were set to drip_step 6 after their welcome: that must not skip any LA email.
    assert.equal(S.alreadySent(laMember({ oldDripStep: 6 })).size, 0);
    assert.equal(S.nextEmail(laMember({ oldDripStep: 6 }), at(2)), "O1");
    assert.equal(S.nextEmail(laMember({ sends: sends({ O1: 2 }) }), at(5)), "O2");
    assert.equal(S.nextEmail(laMember({ sends: sends({ O1: 2, O2: 5 }) }), at(35)), "LA-1");
    assert.equal(S.nextEmail(laMember({ sends: sends({ O1: 2, O2: 5, "LA-1": 35 }) }), at(65)), "LA-2");
    const trip = new Date("2027-04-01T00:00:00Z");
    const day = (iso) => new Date(`${iso}T08:00:00Z`);
    assert.equal(S.nextEmail(laMember({ sends: sends({ O1: 2, O2: 5 }), tripStart: trip }), day("2027-03-27")), "LA-5");
    assert.equal(S.nextEmail(laMember({ sends: sends({ O1: 2, O2: 5, "LA-7": 88 }), tripStart: trip }), day("2027-04-01")), "LA-8");
    // An NYC member never gets an LA email, and the other way round.
    assert.equal(S.nextEmail(member({ sends: sends({ O1: 2, O2: 5 }) }), at(35)), "NYC-1");
  }
});

test("answers from O1/O2 belong to the member's city; library emails to their own", async () => {
  const A = await loadTypescriptModule("../../app/lib/nurture/answers.ts");
  assert.equal(A.cityForEmailId("O1", "la"), "la");
  assert.equal(A.cityForEmailId("O2", null), "nyc");
  assert.equal(A.cityForEmailId("LA-5", "nyc"), "la");
  assert.equal(A.cityForEmailId("NYC-3", "la"), "nyc");
});

test("every LA email (O1, O2 and LA-1..LA-8) renders with real links and no placeholders", () => {
  const dir = new URL("../../content/emails/nurturing/", import.meta.url);
  const all = ["onboarding.md", "library-la.md"].flatMap((f) => D.parseDrafts(readFileSync(new URL(f, dir), "utf8")));
  const pick = (id, v = "") => all.find((e) => e.id === id && (e.variant || "") === v);
  const ids = [["O1", "LA"], ["O2", "Los Angeles"], ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`LA-${n}`, ""])];
  for (const [id, v] of ids) {
    const draft = pick(id, v);
    assert.ok(draft, `${id} draft found`);
    const out = D.renderDraft(draft, {
      base: "https://www.travelsamericas.com", token: "m1.LA-1.abc.sig", firstName: "Ana", city: { name: "Los Angeles", path: "la" },
      tripStart: "Mar 14", anchoredT30: true, logoUrl: "https://www.travelsamericas.com/email/travels-americas-logo.png",
      postalAddress: "PO Box 1, Los Angeles, CA", unsubscribeUrl: "https://www.travelsamericas.com/api/unsubscribe?token=x", manageUrl: "https://www.travelsamericas.com/profile",
    });
    assert.doesNotMatch(out.html, /\{\{|TEST-TOKEN|Draft for approval/, `${id} has no placeholders`);
    assert.doesNotMatch(out.html, /\bgrey\b/i, `${id} uses US spelling`);
    for (const [, href] of out.html.matchAll(/href="([^"]+)"/g)) assert.match(href, /^https:\/\/www\.travelsamericas\.com\//, `${id}: ${href}`);
    // Every answer button saves an answer (none falls back to the profile page), except "Pick my home airport".
    for (const [, href, label] of out.html.matchAll(/href="([^"]+)"[^>]*border-radius:999px[^>]*>([^<]+)</g)) {
      if (label !== "Pick my home airport") assert.match(href, /\/email\/answer\//, `${id}: "${label}" button`);
    }
  }
});

test("O0, the welcome email for every city, renders cleanly and its city buttons save an answer", async () => {
  const A = await loadTypescriptModule("../../app/lib/nurture/answers.ts");
  const all = D.parseDrafts(readFileSync(new URL("../../content/emails/nurturing/onboarding.md", import.meta.url), "utf8"));
  const o0 = all.find((e) => e.id === "O0" && !e.variant);
  assert.ok(o0);
  const out = D.renderDraft(o0, {
    base: "https://www.travelsamericas.com", token: "m1.O0.abc.sig", firstName: "Ana", city: { name: "New York", path: "nyc" },
    tripStart: null, anchoredT30: false, logoUrl: "https://www.travelsamericas.com/email/travels-americas-logo.png",
    postalAddress: "PO Box 1", unsubscribeUrl: "https://www.travelsamericas.com/api/unsubscribe?token=x", manageUrl: "https://www.travelsamericas.com/profile",
  });
  assert.doesNotMatch(out.html, /\{\{|TEST-TOKEN/);
  assert.match(out.html, /\/email\/guide\/m1\.O0\.abc\.sig/);
  const cities = [...out.html.matchAll(/\/email\/answer\/city\/[^/]+\/([a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(cities, ["nyc", "la", "orlando", "lasvegas", "not-sure"]);
  for (const c of cities) assert.ok(A.EMAIL_ANSWERS.city.choices[c], c);
  // The pack button goes in just before the city question.
  assert.ok(out.html.includes('<div style="margin:18px 0;padding:16px;border-radius:10px;background:#f0fdfa">'));
});
