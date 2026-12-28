# Miscelato

Miscelato will be a bilingual Polish and English cocktail catalogue. Readers
will be able to browse 55 cocktails, search by name, ingredient, category or
taste, and filter by category. Switching languages will keep the same recipe
open. Miscelato will remember the language choice and default to Polish.

Each detail page will show the supplied quantities, method, taste, garnish,
serving and variation notes, and watercolor. The layout must keep the entire
illustration visible and support keyboard navigation on small and large screens.

## Content

The read-only source is `Miscelato-recipes.zip`. Read its README before
importing. Keep the archive and any extracted source outside this repository.

The [Polish](docs/data/recipes.pl.json) and [English](docs/data/recipes.en.json)
catalogues are byte-for-byte copies of the files with the same names in the
archive’s `data/` directory. Each is a JSON array of 55 recipes. Pair them by
`number` because names and array positions can differ.

| Field | Meaning |
| --- | --- |
| `number` | Stable integer identifier shared across languages, initially 1–55. |
| `name` | Recipe name. A trailing `*` marks a variation on a classic. |
| `category` | Localized category label. |
| `ingredients` | Display text, usually separated by middle dots (`·`). Liquids default to millilitres per serving. |
| `method` | Preparation instructions, including glassware where supplied. |
| `taste` | Localized description of the flavor. |
| `garnish` | Finishing touch for the drink. |
| `image` | Shared filename stem for `artwork/cocktails/<image>.webp` in the export. |

In both languages, recipes 51–55 use commas between ingredients and supply
empty strings for `taste` and `garnish`. Keep both fields present.

Preserve the ingredient text, counts and explicit units. Use the supplied
serving and variation guidance. Never invent translations, quantities or
structured ingredient data. The 55 pairs intentionally share 25 watercolors.
Import only referenced originals in the artwork step.

## Development

The site will use native
HTML, CSS, ES modules and JSON under `docs/`, with relative paths for GitHub
Pages project URLs. It will require no build, framework, CDN or runtime
dependency.

Once the site exists, preview it from the repository root with
`python3 -m http.server 8000 --bind 127.0.0.1` and open
[the local catalogue](http://127.0.0.1:8000/docs/). The nested URL helps
catch links that assume the site lives at the server root.

Run `node --test` from the repository root with Node.js 24. The built-in
test runner needs no dependency installation. The tests check that each
language contains every number from 1 to 55 exactly once, that all fields
follow the rules above and that paired image keys match regardless of order.

Follow [AGENTS.md](AGENTS.md) for the one-commit workflow. Run
`node --check docs/assets/app.js` once the script exists. Check visible
changes at narrow and wide widths in Polish and English as each language
becomes available.

## Roadmap

Next, deliver the Polish list, language switching, recipe details, watercolors,
search and category filters in separate commits. Finish with GitHub Actions
running the local checks. Keep deployment disabled and pause for scope review
before planning the quiz, bar guides or browser-only personal recipes.
