import { test } from "node:test";
import assert from "node:assert/strict";
import {
  templates,
  fieldList,
  emptyPlanner,
  buildReformatPrompt,
  parseFormatted,
  NOT_SPECIFIED,
} from "../src/index.js";

const MB = "managebac-pyp";

test("the ManageBac template is registered and has a source", () => {
  assert.ok(templates[MB]);
  assert.match(templates[MB].source, /^https:\/\/help\.managebac\.com\//);
});

test("fieldList is flat, ordered and has no duplicate labels", () => {
  const list = fieldList(MB);
  assert.equal(list[0].field, "Transdisciplinary Theme");
  assert.equal(list[1].field, "Central Idea");
  const labels = list.map((x) => x.field);
  assert.equal(new Set(labels).size, labels.length);
});

test("unknown template names give a helpful error", () => {
  assert.throws(() => fieldList("nope"), /Available: managebac-pyp/);
});

test("custom templates work", () => {
  const custom = { name: "My school", sections: [{ title: "Big idea", fields: ["Central Idea"] }] };
  assert.deepEqual(fieldList(custom), [{ section: "Big idea", field: "Central Idea" }]);
});

test("emptyPlanner lists every field as a ### heading", () => {
  const md = emptyPlanner(MB);
  for (const { field } of fieldList(MB)) assert.ok(md.includes(`### ${field}`), field);
  assert.ok(!/\n{3,}/.test(md));
});

test("buildReformatPrompt includes every heading, the plan and the rules", () => {
  const prompt = buildReformatPrompt("Central idea: Water is essential to life.", MB);
  for (const { field } of fieldList(MB)) assert.ok(prompt.includes(`### ${field}`));
  assert.ok(prompt.includes("Water is essential to life."));
  assert.ok(prompt.includes(NOT_SPECIFIED));
  assert.match(prompt, /Do not invent/);
});

test("buildReformatPrompt rejects an empty plan", () => {
  assert.throws(() => buildReformatPrompt("   ", MB));
});

test("parseFormatted reads values back and clears 'not specified'", () => {
  const md = [
    "## Inquiry",
    "### Transdisciplinary Theme",
    "Sharing the planet",
    "### Central Idea",
    "Water is essential to life.",
    "### Lines of Inquiry",
    "- Where water comes from",
    "- How we use water",
    "## Action",
    "### Student-initiated Action",
    NOT_SPECIFIED,
    "### Some Unknown Heading",
    "ignored",
  ].join("\n");
  const out = parseFormatted(md, MB);
  assert.equal(out["Transdisciplinary Theme"], "Sharing the planet");
  assert.equal(out["Central Idea"], "Water is essential to life.");
  assert.equal(out["Lines of Inquiry"], "- Where water comes from\n- How we use water");
  assert.equal(out["Student-initiated Action"], "");
  assert.equal(out["Looking Back"], "");
  assert.ok(!("Some Unknown Heading" in out));
});

test("parseFormatted matches headings case-insensitively", () => {
  const out = parseFormatted("### central idea\nChange is constant.", MB);
  assert.equal(out["Central Idea"], "Change is constant.");
});
