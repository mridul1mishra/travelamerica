import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

// The planning guide PDF is members-only: not in public/, served by /profile/guide/pdf (signed in)
// or /email/guide/[token]/pdf (valid personal email link). The old public address redirects to sign-in.
const root = new URL("../../", import.meta.url);
const { MEMBER_GUIDES } = await loadTypescriptModule("../../app/lib/member-guides.ts");

test("the planning guide PDF is not public", () => {
  assert.equal(existsSync(new URL("public/guides/travels-americas-planning-guide.pdf", root)), false);
  assert.equal(existsSync(new URL("content/planning-guide/travels-americas-planning-guide.pdf", root)), true);
});

test("the member home links the members-only PDF route", () => {
  assert.equal(MEMBER_GUIDES.find((g) => g.id === "planning-guide").pdfHref, "/profile/guide/pdf");
});

test("the server bundle includes the PDF for both routes, and the old address redirects", () => {
  const config = readFileSync(new URL("next.config.js", root), "utf8");
  for (const route of ["/profile/guide/pdf", "/email/guide/[token]/pdf"]) {
    assert.match(config, new RegExp(`"${route.replace(/[[\]/]/g, "\\$&")}": \\["\\./content/planning-guide/travels-americas-planning-guide\\.pdf"\\]`), route);
  }
  const redirects = JSON.parse(readFileSync(new URL("vercel.json", root), "utf8")).redirects;
  const old = redirects.find((r) => r.source === "/guides/travels-americas-planning-guide.pdf");
  assert.equal(old?.destination, "/profile/guide/pdf");
});

test("the PDF routes check sign-in or the email token before serving the file", () => {
  const profile = readFileSync(new URL("app/profile/guide/pdf/route.ts", root), "utf8");
  assert.match(profile, /getMemberSession/);
  assert.match(profile, /if \(!memberId\) return Response\.redirect/);
  const email = readFileSync(new URL("app/email/guide/[token]/pdf/route.ts", root), "utf8");
  assert.match(email, /if \(result\.status === "valid"\)/);
});
