import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

// Unsubscribe: standard one-click headers on every guide and nurturing email; opening the link alone
// (what mail scanners do) changes nothing, the page then posts back from a real browser.
process.env.UNSUBSCRIBE_SECRET ??= "unsubscribe-test-secret-with-at-least-32-characters-x";
const T = await loadTypescriptModule("../../app/lib/unsubscribeToken.ts");
const P = await loadTypescriptModule("../../app/lib/unsubscribe-page.ts", { resolveImports: true });

test("List-Unsubscribe headers point to the member's own link, with one-click", () => {
  const headers = Object.fromEntries(T.unsubscribeHeaders("Ana@Example.com").map((h) => [h.header, h.value]));
  const link = headers["List-Unsubscribe"].match(/<(https:[^>]+)>/)[1];
  assert.equal(T.verifyUnsubscribeToken(new URL(link).searchParams.get("token")), "ana@example.com");
  assert.match(headers["List-Unsubscribe"], /<mailto:info@travelsamericas\.com\?subject=unsubscribe>/);
  assert.equal(headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
});

test("opening the link shows a page that posts back; it doesn't say unsubscribed by itself", () => {
  // The GET handler in app/api/unsubscribe/route.ts only renders this page; the database is touched on POST.
  const token = new URL(T.unsubscribeUrl("ana@example.com")).searchParams.get("token");
  assert.equal(P.emailFromToken(token), "ana@example.com");
  const html = P.confirmPage("ana@example.com", token);
  assert.match(html, /<form id="u" method="post" action="\/api\/unsubscribe\?token=/);
  assert.match(html, /<noscript><button type="submit">Unsubscribe<\/button><\/noscript>/);
  assert.doesNotMatch(html, /you\u2019re unsubscribed/i);
});

test("forged links are refused, and the done page offers a way back", () => {
  assert.equal(P.emailFromToken("forged.sig"), null);
  assert.equal(P.emailFromToken(null), null);
  assert.match(P.unsubscribePage("You\u2019re unsubscribed", "x", true), /member home/);
});
