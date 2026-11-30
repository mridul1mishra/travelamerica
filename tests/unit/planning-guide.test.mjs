import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { loadTypescriptModule } from "./load-typescript-module.mjs";

const { parseGuide, parseInline, resolveHref } = await loadTypescriptModule("../../app/lib/planning-guide.ts");
const guide = parseGuide(readFileSync(new URL("../../content/planning-guide/guide.txt", import.meta.url), "utf8"));
const blocksOf = id => guide.sections.find(section => section.id === id).blocks;
const text = content => content.map(part => part.type === "text" ? part.text : text(part.children)).join("");

test("the real guide parses into its parts and four city sections", () => {
  assert.equal(guide.title, "Your Travels Americas Planning Guide");
  assert.match(guide.subtitle, /New York City/);
  assert.deepEqual(guide.sections.map(section => section.title), [
    "Part 1. Start here", "Part 2. City guides", "New York City", "Los Angeles", "Orlando", "Las Vegas",
    "Part 3. US travel essentials", "Part 4. Getting the most from your free account",
  ]);
  assert.deepEqual(guide.sections.filter(section => section.city).map(section => section.id),
    ["new-york-city", "los-angeles", "orlando", "las-vegas"]);
});

test("each city has the same eight subheadings with unique anchors", () => {
  const ids = new Set();
  for (const section of guide.sections.filter(s => s.city)) {
    const headings = section.blocks.filter(block => block.type === "heading");
    assert.equal(headings.length, 8, section.title);
    assert.match(headings[0].text, /^1\. Quick facts/);
    for (const heading of headings) { assert.ok(!ids.has(heading.id)); ids.add(heading.id); }
  }
});

test("design-team map notes are left out of the page", () => {
  const all = JSON.stringify(guide.sections);
  assert.ok(!all.includes("Map idea"));
});

test("tables keep their shape: comparison has a header, quick facts do not", () => {
  const comparison = blocksOf("part-1-start-here").find(block => block.type === "table");
  assert.equal(comparison.header.length, 6);
  assert.equal(comparison.rows.length, 4);
  const facts = blocksOf("new-york-city").find(block => block.type === "table");
  assert.equal(facts.header, null);
  assert.equal(text(facts.rows[0][0]), "Main airports");
});

test("a bold label followed by a list stays a paragraph and a separate list", () => {
  const blocks = blocksOf("new-york-city");
  const at = blocks.findIndex(block => block.type === "paragraph" && text(block.content) === "Midtown Manhattan");
  assert.ok(at > 0);
  assert.equal(blocks[at + 1].type, "list");
  assert.equal(blocks[at + 1].items.length, 3);
});

test("our own links become site paths; official sites stay external", () => {
  assert.deepEqual(resolveHref("https://www.travelsamericas.com/destination/nyc/best-areas-to-stay"),
    { href: "/destination/nyc/best-areas-to-stay", external: false });
  assert.deepEqual(resolveHref("https://www.cbp.gov/travel"), { href: "https://www.cbp.gov/travel", external: true });
  for (const unsafe of ["javascript:alert(1)", "//evil.example", "data:text/html,x"]) {
    assert.deepEqual(resolveHref(unsafe), { href: "#", external: false });
  }
  const [link] = parseInline("[Profile](https://www.travelsamericas.com/profile)");
  assert.equal(link.type, "link");
  assert.equal(link.href, "/profile");
});
