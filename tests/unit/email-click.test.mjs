import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

process.env.EMAIL_LINK_SECRET = "test-secret-for-email-click-tags-0123456789";
const { tagEmailLink, tagEmailLinks, emailClickClaims } =
  await loadTypescriptModule("../../app/lib/email-click.ts", { resolveImports: true });
const { memberTag } = await loadTypescriptModule("../../app/lib/visit-log.ts");
const tagOf = (url) => new URL(url).searchParams.get("ta");

test("site page links get a signed tag that names the member and email", () => {
  const url = tagEmailLink("https://www.travelsamericas.com/destination/nyc/best-areas-to-stay", "member123", "drip-2");
  assert.match(url, /^https:\/\/www\.travelsamericas\.com\/destination\/nyc\/best-areas-to-stay\?ta=/);
  assert.deepEqual(emailClickClaims(tagOf(url)), { memberId: "member123", emailId: "drip-2" });
});

test("existing query strings and anchors are kept", () => {
  const url = tagEmailLink("https://www.travelsamericas.com/destination/nyc/hotel?from=drip-email#top", "member123", "drip-3");
  assert.match(url, /\/destination\/nyc\/hotel\?from=drip-email&ta=[^#]+#top$/);
});

test("API routes, files and other sites are left alone", () => {
  for (const url of ["https://www.travelsamericas.com/api/unsubscribe?token=x", "https://www.travelsamericas.com/email/NYC-Itinerary.jpg",
    "https://example.com/page"]) assert.equal(tagEmailLink(url, "member123", "welcome"), url);
});

test("only hrefs are tagged in email HTML, never image sources", () => {
  const html = `<img src="https://www.travelsamericas.com/email/a.jpg"/><a href="https://www.travelsamericas.com/destination/nyc">x</a>
    <a href="https://www.travelsamericas.com/api/unsubscribe?token=t">u</a>`;
  const out = tagEmailLinks(html, "member123", "welcome");
  assert.ok(out.includes('src="https://www.travelsamericas.com/email/a.jpg"'));
  assert.match(out, /href="https:\/\/www\.travelsamericas\.com\/destination\/nyc\?ta=/);
  assert.ok(out.includes('href="https://www.travelsamericas.com/api/unsubscribe?token=t"'));
});

test("forged or tampered tags are ignored", () => {
  const good = tagOf(tagEmailLink("https://www.travelsamericas.com/", "member123", "welcome"));
  assert.equal(emailClickClaims("member123.welcome.zz.AAAAAAAAAAAAAAAA"), null);
  assert.equal(emailClickClaims(good.replace("member123", "member999")), null);
  assert.equal(emailClickClaims(null), null);
});

test("visits are tagged by the sign-in cookie first, then the email-click cookie", () => {
  assert.equal(memberTag("ta_mid=signedin1; ta_eml=fromemail1"), "signedin1");
  assert.equal(memberTag("other=1; ta_eml=fromemail1"), "fromemail1");
  assert.equal(memberTag("other=1"), "");
  assert.equal(memberTag(null), "");
});
