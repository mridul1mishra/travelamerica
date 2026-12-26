import test from "node:test";
import assert from "node:assert/strict";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

const J = await loadTypescriptModule("../../app/lib/nurture/journey.ts");
const DAY = 86_400_000;
const now = new Date("2027-03-01T15:00:00Z");
const ago = (d) => new Date(now.getTime() - d * DAY);
const day = (iso) => new Date(`${iso}T00:00:00Z`);
const m = (over = {}) => ({ joinedAt: ago(20), clicks: [], statedCity: null, answers: 0, tripStart: null, tripEnd: null, leadCity: null, ...over });
const click = (page, d) => ({ email: "W2a", page, at: ago(d) });

test("score: clicks, booking pages, answers, city and dates; old clicks count less; idle months cost points", () => {
  assert.equal(J.engagementScore(m(), now), 0);
  assert.equal(J.engagementScore(m({ clicks: [click("/destination/la", 0)] }), now), 2);
  assert.equal(J.engagementScore(m({ clicks: [click("/destination/la/hotel", 0)] }), now), 4);
  assert.equal(J.engagementScore(m({ joinedAt: ago(70), clicks: [click("/destination/la/hotel", 60)] }), now), 0, "4 halves to 2 after 60 days, minus 2 for a month idle");
  assert.equal(J.engagementScore(m({ answers: 2, statedCity: "la", tripStart: day("2027-06-01") }), now), 14);
  assert.equal(J.engagementScore(m({ joinedAt: ago(400), answers: 1 }), now), 0, "never below 0");
});

test("stages from trip dates come first", () => {
  assert.equal(J.journeyStage(m({ tripStart: day("2027-03-01"), tripEnd: day("2027-03-05") }), now), "On trip");
  assert.equal(J.journeyStage(m({ tripStart: day("2027-03-04") }), now), "Leaving soon");
  assert.equal(J.journeyStage(m({ tripStart: day("2027-03-20") }), now), "Booking");
  assert.equal(J.journeyStage(m({ tripStart: day("2027-06-01") }), now), "Planning");
  assert.equal(J.journeyStage(m({ tripStart: day("2027-02-01"), tripEnd: day("2027-02-05") }), now), "Back home");
});

test("without dates: clicks and answers decide", () => {
  assert.equal(J.journeyStage(m(), now), "Dreaming");
  assert.equal(J.journeyStage(m({ leadCity: "la" }), now), "Dreaming", "a sign-up city alone is a guess, not interest");
  assert.equal(J.journeyStage(m({ clicks: [click("/destination/nyc", 2)] }), now), "Choosing");
  assert.equal(J.journeyStage(m({ statedCity: "orlando" }), now), "Choosing");
  assert.equal(J.journeyStage(m({ statedCity: "orlando", answers: 3, clicks: [click("/destination/orlando", 1)] }), now), "Planning");
  assert.equal(J.journeyStage(m({ clicks: [click("/destination/nyc/hotel", 3), click("/destination/nyc/tours-and-tickets", 10)] }), now), "Booking");
  assert.equal(J.journeyStage(m({ joinedAt: ago(200), clicks: [click("/destination/nyc", 190)] }), now), "Cooling off");
});
