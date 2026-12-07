import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

// /register shows the guide the signup will actually be emailed, worked out like registration does.
process.env.EMAIL_LINK_SECRET ??= "register-offer-test-secret-with-at-least-32-characters";
process.env.UNSUBSCRIBE_SECRET ??= "unsubscribe-test-secret-with-at-least-32-characters-x";
process.env.BETTER_AUTH_SECRET ??= "auth-test-secret-with-at-least-32-characters-1234567";
const { registerOfferFor } = await loadTypescriptModule("../../app/lib/register-offer.ts", { resolveImports: true, omitServerOnly: true });

const pick = (params) => { const o = registerOfferFor(params); return [o.requested, o.kind, o.city, o.guide.id, o.preview]; };

test("a guide box shows the guide it asked for", () => {
  assert.deepEqual(pick({ source: "orlando-best-areas-to-stay" }),
    [true, "itinerary", "orlando", "itinerary-orlando", "/guides/previews/orlando-3-day-itinerary.webp"]);
  assert.deepEqual(pick({ source: "best-areas-to-stay" }), [true, "itinerary", "nyc", "itinerary-nyc", "/guides/previews/nyc-3-day-itinerary.webp"]);
  assert.deepEqual(pick({ source: "la-metro-safety-checklist" }),
    [true, "checklist", "la", "safety-checklist-la", "/guides/previews/la-safety-checklist.webp"]);
  assert.deepEqual(pick({ source: "nyc-safety-guide-hero-checklist" }).slice(0, 4), [true, "checklist", "nyc", "safety-checklist-nyc"]);
  assert.deepEqual(pick({ source: "lasvegas-solo-trip" }).slice(0, 4), [true, "itinerary", "lasvegas", "itinerary-lasvegas"]);
});

test("a guide page link counts as asking for that guide", () => {
  assert.deepEqual(pick({ next: "/guides/la" }).slice(0, 4), [true, "itinerary", "la", "itinerary-la"]);
  assert.deepEqual(pick({ next: "/guides/checklists/nyc" }).slice(0, 4), [true, "checklist", "nyc", "safety-checklist-nyc"]);
});

test("menu and hotel links show member perks, plus the city itinerary they'll be emailed", () => {
  assert.deepEqual(pick({}).slice(0, 4), [false, "itinerary", "nyc", "itinerary-nyc"]);
  assert.deepEqual(pick({ next: "/destination/lasvegas/hotel/3", action: "prices" }).slice(0, 4), [false, "itinerary", "lasvegas", "itinerary-lasvegas"]);
  assert.deepEqual(pick({ next: "/profile" }).slice(0, 4), [false, "itinerary", "nyc", "itinerary-nyc"]);
});

test("'what's inside' comes from the welcome email for that guide", () => {
  assert.equal(registerOfferFor({ source: "orlando-x" }).bullets[0], "A printable 3-day Orlando itinerary PDF");
  assert.ok(registerOfferFor({ source: "la-metro-safety-checklist" }).bullets.length >= 3);
  for (const b of registerOfferFor({ source: "nyc-checklist" }).bullets) assert.doesNotMatch(b, /[<>]/);
});
