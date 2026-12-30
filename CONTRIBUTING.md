# Contributing to Miscelato

## Suggest a cocktail

Check the [catalogue](https://paduszyk.github.io/miscelato/) and
[existing issues](https://github.com/paduszyk/miscelato/issues) for the drink.
If someone has already suggested it, add your notes to that discussion.

Otherwise, use **Suggest a drink** in the [issue chooser](https://github.com/paduszyk/miscelato/issues/new/choose).
Put the cocktail's name in the title and include as much as you know about
the recipe.

- List the ingredients with quantities and units.
- Describe how to prepare and serve the drink, including any garnish.
- Link to the source if you have one. For a variation, explain what you changed.

You can propose a recipe in one language. You don't need to prepare a
translation, draw an illustration or edit the catalogue files.

## Report a bug or request a feature

Check [existing issues](https://github.com/paduszyk/miscelato/issues) first.
Use **Report a bug** for something that behaves unexpectedly, or **Request a
feature** for an improvement to the catalogue.
[Choose an issue template](https://github.com/paduszyk/miscelato/issues/new/choose).

## Submit a pull request

1. Create a branch from `main` for one focused change.
2. Use Node.js 24.2 or later in the 24.x series. Run `npm ci` to install
   the development tools.
3. Keep the site in `public/` with relative paths and native HTML, CSS,
   JavaScript modules and JSON. See the [technical guide](docs/README.md)
   for the project structure and content rules.
4. For visible changes, run `npm start` and open the
   [local catalogue](http://127.0.0.1:8000/miscelato/). Check all three languages
   on narrow and wide screens and try navigating with the keyboard.
5. Run `npm run format:check`, `npm run lint` and `npm test`.
6. Open a pull request against `main`. Describe the change, link any related
   issue and mention what you tested or couldn't check.

## Commit messages

Use Conventional Commit types for commits that reach `main`. Use `fix:` for
bug fixes and `feat:` for new features, for example `fix: correct serving
count` or `feat: add a drink filter`. Use other types, such as `docs:` and
`chore:`, for changes that are not fixes or features.

Pushes to `main` release automatically. `fix:` creates a patch release and
`feat:` a minor release. A `!` after the type, as in `feat!:`, or a
`BREAKING CHANGE:` footer creates a major release. Other types do not release
or deploy. GitHub Pages publishes only the tagged release.
