# Contributing

Thank you for helping. You don't need to be a programmer to contribute: teachers who know their planning platform are exactly who this project needs.

## Adding a template

1. Copy `src/templates/managebac-pyp.js` to a new file, for example `src/templates/toddle-pyp.js`.
2. Change `id`, `name`, `source` (a public link showing the labels) and `checkedOn` (today's date).
3. Copy the section and field labels exactly as your platform shows them.
4. Register it in `src/index.js` in the `templates` object.
5. Run `npm test`, then open a pull request.

If you can't write code, open an issue with a screenshot or list of your planner's headings. Remove any student names or school data first.

## Other changes

- Open an issue first for bigger changes.
- Keep the library dependency-free.
- Add a test for new behavior.
- Be kind in reviews. Many contributors here are teachers, new to GitHub.
