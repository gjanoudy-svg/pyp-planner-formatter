# pyp-planner-formatter

Reformat an IB PYP unit plan under the exact field headings of your school's planning platform, so you can copy it into the planner box by box.

I'm a Grade 4 PYP homeroom teacher. Drafting a unit is the creative part. Moving the draft into the planner field by field is the slow part, and it's easy to put things in the wrong box. This small library does the mapping.

It currently ships with the **ManageBac default PYP Unit of Inquiry template**. Templates for other platforms are welcome (see [Contributing](#contributing)).

## What it gives you

| Function | What it does |
|---|---|
| `emptyPlanner(template)` | An empty planner in Markdown, with every section and field as a heading. |
| `buildReformatPrompt(plan, template)` | A prompt for any AI model to re-file your existing plan under the exact headings, without inventing content. Missing fields are marked `— (not specified in this plan)` so you can see the gaps. |
| `parseFormatted(markdown, template)` | Reads the formatted plan back into an object: one value per planner field, ready to paste. |
| `fieldList(template)` | A flat, ordered list of `{ section, field }`. |

No dependencies. Works in Node 18+ and in the browser.

## Install

```bash
npm install github:gjanoudy-svg/pyp-planner-formatter
```

Or copy the `src` folder into your project.

## Example

```js
import { buildReformatPrompt, parseFormatted } from "pyp-planner-formatter";

const myPlan = `
Theme: Sharing the planet
Central idea: Water is essential to life and must be shared fairly.
We will inquire into where water comes from, how we use it and who has access.
Students will keep a water-use diary and present a water-saving plan.
`;

const prompt = buildReformatPrompt(myPlan, "managebac-pyp");
// Send `prompt` to the AI model you use, then:
const fields = parseFormatted(modelOutput, "managebac-pyp");

fields["Central Idea"];
// "Water is essential to life and must be shared fairly."
```

You can also use it with no code at all: run `emptyPlanner("managebac-pyp")` once, and keep the Markdown as a checklist.

## The ManageBac template

Field labels come from ManageBac's help centre article [Creating IB PYP Unit Plans](https://help.managebac.com/hc/en-us/articles/360032247392) (updated 5 November 2026). I checked them on 20 December 2026.

| Section | Fields |
|---|---|
| Inquiry | Transdisciplinary Theme · Central Idea · Lines of Inquiry |
| Learning Goals | Connections: Transdisciplinary and Past · Learning Goals and Success Criteria |
| Specified and Additional Concepts | Specified Concepts · Additional Concepts |
| Developing IB Learners | Learner Profile |
| ATL Skills | Approaches to Learning |
| Action | Student-initiated Action |
| Assessment & Resources | Ongoing Assessment · Making Flexible Use of Resources · Student Self-Assessment · Peer Feedback |
| Learning Experiences | Designing Engaging Learning Experiences · Support Student Agency |
| Reflections | Looking Back · Looking Forward |

Schools can customise their templates. If yours is different, pass your own template object:

```js
const mySchool = {
  name: "My school's PYP planner",
  sections: [
    { title: "Inquiry", fields: ["Central Idea", "Lines of Inquiry", "Teacher Questions"] },
  ],
};
buildReformatPrompt(myPlan, mySchool);
```

## Contributing

Contributions are very welcome, especially from teachers. Good first contributions:

- **A Toddle PYP template.** If your school uses Toddle, add `src/templates/toddle-pyp.js` with your planner's labels and a link to where they come from.
- **Other programmes and platforms**, such as MYP unit planners or other school systems.
- **Translations of the prompt** (for example Portuguese, Spanish or Arabic) for teachers who plan in other languages.

See [CONTRIBUTING.md](CONTRIBUTING.md). Run `npm test` before opening a pull request.

## Disclaimer

This is an independent project. It is not affiliated with or endorsed by the International Baccalaureate Organization, Faria Education Group (ManageBac) or Toddle. Product names belong to their owners.

## License

[MIT](LICENSE) © Ghaith Janoudy Penaforte
