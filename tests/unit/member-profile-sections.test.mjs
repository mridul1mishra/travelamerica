import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

// Member home: one profile section at a time by priority, trips going out of date, answer checks,
// and guide order (requested guide, then the next-trip city, then the rest).
const P = await loadTypescriptModule("../../app/lib/profile-sections.ts");
const { orderGuides } = await loadTypescriptModule("../../app/lib/member-guides.ts");

const DAY = 86_400_000;
const now = Date.parse("2026-12-05T12:00:00Z");
const ago = (days) => new Date(now - days * DAY).toISOString();

test("sections are asked one at a time, highest priority first, until each is complete", () => {
  assert.equal(P.currentSection({}, now).id, "trip");
  assert.equal(P.currentSection({ destination: "orlando", tripUpdatedAt: ago(1) }, now).id, "trip", "trip stays until timing is answered too");
  const tripDone = { destination: "orlando", timing: "next-month", tripUpdatedAt: ago(1) };
  assert.equal(P.currentSection(tripDone, now).id, "style");
  assert.equal(P.currentSection({ ...tripDone, party: "solo" }, now).id, "style");
  assert.equal(P.currentSection({ ...tripDone, party: "solo", budget: "150-250" }, now).id, "interests");
  const all = { ...tripDone, party: "solo", budget: "150-250", interests: ["food"], concern: "none", homeCity: "Boston" };
  assert.equal(P.currentSection(all, now), null);
  assert.equal(P.profilePercent(all, now), 100);
  assert.equal(P.profilePercent({}, now), 0);
});

test("'Not sure yet' completes the trip section; exact timing needs dates", () => {
  assert.equal(P.currentSection({ destination: "not-sure", tripUpdatedAt: ago(1) }, now).id, "style");
  assert.equal(P.currentSection({ destination: "nyc", timing: "exact", tripUpdatedAt: ago(1) }, now).id, "trip");
  assert.equal(P.currentSection({ destination: "nyc", timing: "exact", tripStart: "2027-01-10", tripEnd: "2027-01-14", tripUpdatedAt: ago(1) }, now).id, "style");
});

test("the trip section comes back when the trip answer is out of date", () => {
  const base = { party: "solo", budget: "under-150", interests: ["food"], concern: "none", homeCity: "Boston" };
  const cases = [
    [{ destination: "nyc", timing: "next-month", tripUpdatedAt: ago(61) }, false],
    [{ destination: "nyc", timing: "next-month", tripUpdatedAt: ago(63) }, true],
    [{ destination: "nyc", timing: "2-3-months", tripUpdatedAt: ago(99) }, false],
    [{ destination: "nyc", timing: "2-3-months", tripUpdatedAt: ago(101) }, true],
    [{ destination: "nyc", timing: "exact", tripStart: "2026-11-01", tripEnd: "2026-12-04", tripUpdatedAt: ago(40) }, true],
    [{ destination: "nyc", timing: "exact", tripStart: "2026-12-01", tripEnd: "2026-12-05", tripUpdatedAt: ago(40) }, false],
    [{ destination: "nyc", timing: "later-this-year", tripUpdatedAt: "2026-01-05T00:00:00Z" }, false],
    [{ destination: "nyc", timing: "later-this-year", tripUpdatedAt: "2025-11-05T00:00:00Z" }, true],
    [{ destination: "not-sure", tripUpdatedAt: ago(59) }, false],
    [{ destination: "not-sure", tripUpdatedAt: ago(61) }, true],
  ];
  for (const [trip, stale] of cases) {
    assert.equal(P.tripIsStale(trip, now), stale, JSON.stringify(trip));
    assert.equal(P.currentSection({ ...base, ...trip }, now)?.id ?? null, stale ? "trip" : null, JSON.stringify(trip));
  }
  // An out-of-date trip doesn't count toward the %.
  assert.ok(P.profilePercent({ ...base, ...cases[1][0] }, now) < 100);
});

test("answers are checked against the config", () => {
  assert.equal(P.cleanAnswer("destination", "orlando"), "orlando");
  assert.equal(P.cleanAnswer("destination", "paris"), null);
  assert.equal(P.cleanAnswer("budget", "400-plus"), "400-plus");
  assert.equal(P.cleanAnswer("gender", "x"), null, "only the agreed questions exist");
  assert.deepEqual(P.cleanAnswer("interests", ["food", "food", "shows"]), ["food", "shows"]);
  assert.equal(P.cleanAnswer("interests", ["food", "shows", "museums", "outdoors"]), null, "at most 3");
  assert.equal(P.cleanAnswer("interests", ["casinos"]), null);
  assert.equal(P.cleanAnswer("interests", "food"), null);
  assert.equal(P.cleanAnswer("homeCity", "  Boston <b>  "), "Boston b");
  assert.equal(P.cleanAnswer("homeCity", "B"), null);
  assert.equal(P.cleanAnswer("homeCity", 42), null);
  assert.deepEqual(P.cleanTripDates("2027-01-10", "2027-01-14", now), { start: "2027-01-10", end: "2027-01-14" });
  assert.equal(P.cleanTripDates("2027-01-14", "2027-01-10", now), null, "end before start");
  assert.equal(P.cleanTripDates("2026-10-01", "2026-10-05", now), null, "already over");
  assert.equal(P.cleanTripDates("2029-06-01", "2029-06-05", now), null, "more than 2 years ahead");
  assert.equal(P.cleanTripDates("tomorrow", "2027-01-10", now), null);
});

test("guides: requested first, then the next-trip city, then everything else", () => {
  const ids = ({ top, more }) => [top.map((g) => `${g.id}:${g.tag ?? ""}`), more.map((g) => g.id)];
  const rest = ["planning-guide", "safety-checklist-nyc", "safety-checklist-la"];
  assert.deepEqual(ids(orderGuides("orlando", null)), [["itinerary-orlando:sent"], ["itinerary-nyc", "itinerary-la", "itinerary-lasvegas", ...rest]]);
  assert.deepEqual(ids(orderGuides("orlando", "nyc")), [["itinerary-orlando:sent", "itinerary-nyc:trip"], ["itinerary-la", "itinerary-lasvegas", ...rest]]);
  assert.deepEqual(ids(orderGuides("nyc", "nyc")), [["itinerary-nyc:sent"], ["itinerary-orlando", "itinerary-la", "itinerary-lasvegas", ...rest]]);
  // No requested guide and no trip: the itineraries lead, untagged.
  assert.deepEqual(ids(orderGuides(null, null)), [["itinerary-orlando:", "itinerary-nyc:"], ["itinerary-la", "itinerary-lasvegas", ...rest]]);
  assert.deepEqual(ids(orderGuides(null, "nyc")), [["itinerary-nyc:trip"], ["itinerary-orlando", "itinerary-la", "itinerary-lasvegas", ...rest]]);
  // LA has its own itinerary: an LA signup gets it as "Sent to you", an LA trip as "For your next trip".
  assert.deepEqual(ids(orderGuides("la", null)), [["itinerary-la:sent"], ["itinerary-orlando", "itinerary-nyc", "itinerary-lasvegas", ...rest]]);
  assert.deepEqual(ids(orderGuides("nyc", "la")), [["itinerary-nyc:sent", "itinerary-la:trip"], ["itinerary-orlando", "itinerary-lasvegas", ...rest]]);
  // So does Las Vegas now.
  assert.deepEqual(ids(orderGuides("lasvegas", null)), [["itinerary-lasvegas:sent"], ["itinerary-orlando", "itinerary-nyc", "itinerary-la", ...rest]]);
  assert.deepEqual(ids(orderGuides("nyc", "lasvegas")), [["itinerary-nyc:sent", "itinerary-lasvegas:trip"], ["itinerary-orlando", "itinerary-la", ...rest]]);
  // A trip city without its own guide doesn't add a card.
  assert.deepEqual(ids(orderGuides("nyc", "not-sure")), [["itinerary-nyc:sent"], ["itinerary-orlando", "itinerary-la", "itinerary-lasvegas", ...rest]]);
});
