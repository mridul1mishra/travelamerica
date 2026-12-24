import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

const { isPageLoad, cleanPath, cleanData, loggedPath, repeatKey } = await loadTypescriptModule("../../app/lib/visit-log.ts");
const headers = (h) => new Headers(h);
const params = (q = "") => new URLSearchParams(q);

test("a full page load is logged", () => {
  assert.equal(isPageLoad(headers({ "sec-fetch-dest": "document" }), params()), true);
  assert.equal(isPageLoad(headers({}), params()), true); // crawlers and old browsers send no fetch headers
});

test("router requests inside an open page are not page loads", () => {
  assert.equal(isPageLoad(headers({ rsc: "1" }), params()), false); // client-side navigation or prefetch
  assert.equal(isPageLoad(headers({ "next-router-prefetch": "1" }), params()), false);
  assert.equal(isPageLoad(headers({ "next-router-segment-prefetch": "/_tree" }), params()), false);
  assert.equal(isPageLoad(headers({ "next-router-state-tree": "%5B%5D" }), params()), false);
  assert.equal(isPageLoad(headers({}), params("_rsc=abc12")), false);
});

test("browser speculative prefetches are not page loads", () => {
  assert.equal(isPageLoad(headers({ "sec-purpose": "prefetch;prerender" }), params()), false);
  assert.equal(isPageLoad(headers({ purpose: "prefetch" }), params()), false);
});

test("only site page paths are accepted from the browser", () => {
  assert.equal(cleanPath("/destination/nyc/nyc-subway-map"), "/destination/nyc/nyc-subway-map");
  assert.equal(cleanPath("/"), "/");
  for (const bad of ["", "nyc", "/a?b=1", "/a#x", "/api/collect", "/_next/data", "/admin", "/admin/visits", "/.well-known/x", "/a b", 42, null]) {
    assert.equal(cleanPath(bad), null, String(bad));
  }
  assert.equal(cleanPath(`/${"a".repeat(250)}`), null);
});

test("event data keeps a few short fields only", () => {
  assert.deepEqual(cleanData({ prompt: "guide-box", source: "nyc-safety-guide", n: 2 }), { prompt: "guide-box", source: "nyc-safety-guide", n: 2 });
  assert.deepEqual(cleanData({ Email: "x@y.z", "bad-key": 1, nested: { a: 1 }, inf: Infinity }), {});
  assert.equal(cleanData({ long: "x".repeat(500) }).long.length, 200);
  assert.equal(Object.keys(cleanData(Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`k${"abcdefghijklmnopqrst"[i]}`, i])))).length, 8);
  assert.deepEqual(cleanData("text"), {});
  assert.deepEqual(cleanData([1, 2]), {});
});

test("email link tokens are still hidden", () => {
  assert.equal(loggedPath("/email/guide/abc.def.ghi"), "/email/guide/[token]");
});

test("background fetches from an open page are not page views (Safari bursts)", () => {
  assert.equal(isPageLoad(headers({ "sec-fetch-mode": "navigate", "sec-fetch-dest": "document" }), params()), true);
  assert.equal(isPageLoad(headers({ "sec-fetch-mode": "cors", "sec-fetch-dest": "empty" }), params()), false);
  assert.equal(isPageLoad(headers({ "sec-fetch-mode": "no-cors" }), params()), false);
  assert.equal(isPageLoad(headers({ "sec-fetch-dest": "iframe" }), params()), false);
});

test("repeat key: same visitor and page match, anything else differs", () => {
  const ua = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)";
  assert.equal(repeatKey("1.2.3.4", ua, "/about"), repeatKey("1.2.3.4", ua, "/about"));
  assert.notEqual(repeatKey("1.2.3.4", ua, "/about"), repeatKey("1.2.3.4", ua, "/privacy"));
  assert.notEqual(repeatKey("1.2.3.4", ua, "/about"), repeatKey("1.2.3.5", ua, "/about"));
  assert.notEqual(repeatKey("1.2.3.4", ua, "/about"), repeatKey("1.2.3.4", "Other browser", "/about"));
  assert.ok(!repeatKey("1.2.3.4", ua, "/about").includes("iPhone"));
});
