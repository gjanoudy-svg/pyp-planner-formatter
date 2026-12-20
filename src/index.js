// pyp-planner-formatter
// Turn any IB PYP unit plan (from a teacher, a document or an AI model) into
// the exact field headings of a school's planning platform, so it can be
// copied box by box into the planner.

import managebacPyp from "./templates/managebac-pyp.js";

export const templates = {
  [managebacPyp.id]: managebacPyp,
};

export const NOT_SPECIFIED = "— (not specified in this plan)";

function resolve(template) {
  if (typeof template === "string") {
    const t = templates[template];
    if (!t) {
      throw new Error(
        `Unknown template "${template}". Available: ${Object.keys(templates).join(", ")}`,
      );
    }
    return t;
  }
  if (!template || !Array.isArray(template.sections)) {
    throw new Error("A template needs a 'sections' array.");
  }
  return template;
}

/** Flat list of { section, field } in planner order. */
export function fieldList(template) {
  const t = resolve(template);
  return t.sections.flatMap((s) => s.fields.map((field) => ({ section: s.title, field })));
}

/** An empty planner in Markdown: ## for sections, ### for fields. */
export function emptyPlanner(template, placeholder = "") {
  const t = resolve(template);
  const lines = [`# ${t.name}`, ""];
  for (const s of t.sections) {
    lines.push(`## ${s.title}`, "");
    for (const f of s.fields) {
      lines.push(`### ${f}`, "", placeholder, "");
    }
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

/**
 * A prompt that asks a language model to re-file an existing plan under the
 * template's exact headings. It reformats only: nothing new is invented, and
 * missing fields are marked so the teacher can see the gaps.
 */
export function buildReformatPrompt(plan, template) {
  if (typeof plan !== "string" || plan.trim() === "") {
    throw new Error("plan must be a non-empty string");
  }
  const t = resolve(template);
  const headings = t.sections
    .map((s) => [`## ${s.title}`, ...s.fields.map((f) => `### ${f}`)].join("\n"))
    .join("\n\n");

  return [
    `Reformat the IB PYP unit plan below for the planner "${t.name}".`,
    "",
    "Rules:",
    "1. Use exactly these headings, in this order, and no others:",
    "",
    headings,
    "",
    "2. Move the plan's existing content under the heading where it belongs. Keep the teacher's wording.",
    "3. Do not invent, add or improve content. This is a reformat, not a new plan.",
    `4. If the plan has nothing for a field, write exactly: ${NOT_SPECIFIED}`,
    "5. Output only the formatted plan in Markdown, with no introduction or closing remarks.",
    "",
    "<plan>",
    plan.trim(),
    "</plan>",
  ].join("\n");
}

/**
 * Read a formatted plan back into an object keyed by field label,
 * so each value can be pasted into its own planner box.
 * Fields that are missing or marked as not specified come back as "".
 */
export function parseFormatted(markdown, template) {
  const t = resolve(template);
  const known = new Set(fieldList(t).map((x) => x.field.toLowerCase()));
  const out = Object.fromEntries(fieldList(t).map((x) => [x.field, ""]));
  const byLower = Object.fromEntries(Object.keys(out).map((k) => [k.toLowerCase(), k]));

  let current = null;
  let buffer = [];
  const flush = () => {
    if (current) {
      const text = buffer.join("\n").trim();
      out[current] = text === NOT_SPECIFIED ? "" : text;
    }
    buffer = [];
  };

  for (const line of String(markdown).split(/\r?\n/)) {
    const h3 = line.match(/^###\s+(.+?)\s*$/);
    const h12 = line.match(/^#{1,2}\s+/);
    if (h3) {
      flush();
      const key = h3[1].toLowerCase();
      current = known.has(key) ? byLower[key] : null;
    } else if (h12) {
      flush();
      current = null;
    } else if (current) {
      buffer.push(line);
    }
  }
  flush();
  return out;
}
