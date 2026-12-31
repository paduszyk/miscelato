# Miscelato technical guide

[Local preview](#local-preview) · [Checks](#checks) · [Content](#content) · [Project overview](../README.md)

## Application structure

The preview server exposes only `public/`. The browser loads
[`app.js`](../public/assets/app.js) from [the entry page](../public/index.html).
It coordinates data loading, rendering and keyboard interaction.
[`catalogue.js`](../public/assets/catalogue.js) handles search, filtering,
grouping and recipe details. Language preferences and quiz scoring live in
separate modules under [assets](../public/assets/).

## Catalogue behavior

Miscelato lists 78 drinks in Polish, English and Italian, grouped by category.

On wide screens, the navigation bar shows the brand, search field, menu and
language selector in that order. The menu sits halfway between search and
the language selector. At 64rem and below, search occupies a full row. The
brand sits to the left of the menu and moves to its own centered row at
38rem and below. Keyboard focus follows the visible order. The bar stays at the top
unless it would occupy half the viewport or more. In the stacked layout
only the search field stays visible on downward scroll. The full bar returns
on upward scroll or keyboard focus. After scrolling one screen down, use the
floating arrow to return to the top. It hides near the end of the catalogue.
On touchscreens, tap each return link and scroll back. Both should return
to their light appearance after release. Tab to each link to check its outline.

Both brand links return to the top of the catalogue, including from the guide.
Check that search, language and age confirmation survive either link. A real
reload still requires confirmation unless the visitor chose to be remembered.

The browser tab shows the localized view name and a simplified version of
the cocktail glass logo.

Before opening the catalogue, visitors confirm that they are at least 18.
Visitors who check **Remember me** (unchecked by default) get the
confirmation saved in the `miscelato.ageConfirmed` cookie for 180 days
(`Path=/`, `SameSite=Lax`). It is used only to remember the confirmation and is
not used for tracking. Without it, no cookie is saved and the gate returns on
the next page load. The age gate offers **Polski**, **English** and
**Italiano** buttons before visitors continue. Visitors who decline remain
on the gate.
Check the footer notice in landscape. Its heading and arrow should stay
light against the dark background when collapsed and expanded.
Expand **Terms of use and browser storage** on the age gate or in the footer.
The same notice explains how to clear the cookie and local data. The language,
favorites, basket, party details and shopping checklist can persist independently of
**Remember me**. Downloaded JSON files remain separate from browser storage.

The back-to-top link sits below the recipes. The dark footer
places the warning pictograms on the left and the branding on the right.
The desktop row below contains copyright, three feedback links, the shopping list guide and the GitHub
panel. “Suggest a cocktail”, “Report a bug” and “Request a feature” each open
their matching GitHub issue template. At 44rem and below, the centered pictograms
and branding stack above four equal-width links, each with its icon centered
above its label. At 30rem and below, the four links form a two-by-two grid.
Check at 320px that the compact footer still shows every link and that
the storage notice opens with Enter.
A horizontal rule separates these links from the mobile bottom row, with
copyright on the left and GitHub on the right.
The glass and Miscelato name form one homepage link at every screen width.
The logo height matches the site name’s font size.
Each pictogram has a localized caption on its right. At 27rem and below,
the pictograms sit above their captions in three equal columns.
Screen readers announce a shared warning against
drinking under 18, during pregnancy or before driving. The GitHub logo and
[paduszyk/miscelato](https://github.com/paduszyk/miscelato) link to the repository.
The Pages workflow replaces the `<!-- deployed-commit -->` marker with a link to
the released tag, such as `v1.2.0`, below the repository name; the Vercel preview
workflow uses an eight-character commit link instead. A branch
icon appears beside the commit hash. The GitHub logo is centered vertically
beside both links. Local previews omit this link.
Saved orders and filter mappings use stable recipe IDs, so inserting a drink
does not change existing orders.

Each entry shows its name and, when supplied, its taste. Use the flags to
change languages. Hover over a flag to see the language name. The current catalogue stays visible while the
translation loads. Miscelato keeps expanded recipes open by number and
restores the viewport position of a visible open recipe. It saves your
language choice in local storage under
`miscelato.language`. A missing, unsupported or inaccessible preference
defaults to Polish. You can still switch languages if storage is blocked.

Search as you type to match part of a name, ingredient list, category or
taste in the active language. Search ignores case, surrounding spaces and
Polish diacritics. For example, `jalowcowy` matches `jałowcowy`.

Choose alcohol bases, flavors and categories independently. A recipe must match the
search text and at least one selection in each active group. For example,
choose **Gin** and **Vodka** under alcohol base and **Citrus** under flavor
to find citrus drinks based on either gin or vodka. Leave a group empty
to include every option. Each recipe appears once.
Category options come from the catalogue headings. Each group uses its lowest
recipe number as a stable key across translations.
Switching languages retains selections and reruns the query against the
translated text. **Reset filters** clears all controls and returns focus
to search. Expanded rows stay open.

Choose **Alcohol-free** to replace the base selection with alcohol-free recipes.
**Surprise me** opens a random match and avoids an immediate repeat when
possible. Check that it is disabled with no matches. Save a recipe with the heart
beside its plus button, then select the heart beside the filters to see favorites.
On wide screens, check that showing a single favorite keeps the same column
width and font sizes as the full catalogue.
At every width, the minus and count remain visible at zero. Check that the
minus is disabled at zero and the controls stay aligned as quantities change. Verify that
tapping the heart leaves the quantity and disclosure unchanged. Reload and
switch languages to verify that saved recipe IDs persist. Resetting
filters keeps favorites. With browser storage blocked, changes last only for
the current page.

On narrow screens the result count or no-match message and reset control sit
above the filter groups. Try an unmatched query, then clear it. Block the
recipe request and check that the catalogue itself shows the retry button.

On narrow screens, the **Filters** heading is centered above the collapsed
filter groups. Above 56rem, the groups start open in a left sidebar.
Crossing this breakpoint restores the corresponding layout without clearing
selections. Resize from desktop to phone and check that the shortcut takes
no space until focused with Tab from the search field.

Use a group heading to toggle its options. Click an option or focus it
and press Space to toggle it. Selected options have bold text on a burgundy
background. Press Escape within an open group
to close it and return focus to its heading. Closed groups list your active
choices. When there are results, press Tab from search and then Enter to
skip the filters and focus the first matching recipe.

With no drinks selected, open the basket. Check that the smaller hint shows
the same rounded square plus as the catalogue. Add a drink and confirm that
the total replaces the hint. Remove the last serving to restore the hint.

On a phone, open Enzoni and rotate to landscape and back. Check that the
recipe labels and instructions stay smaller than the drink title and that
pinch zoom still works. In both orientations, filter group headings should
be slightly smaller than drink section headings.

Select a recipe row or focus it and press Enter or Space to show quantities,
method, garnish when supplied, serving guidance and any variant note.
Names appear without asterisks. Only the expanded recipe says that it is
a twist on a classic, in a highlighted note that stands apart from the
serving guidance.
Select the row again to collapse it. The name returns to its original color
even if the pointer stays over it. Pressing Escape inside the
recipe returns focus to its summary.

## Content

See the [shopping list audit](shopping-audit.md) for quantity and unit exceptions.

The read-only source is `Miscelato-recipes.zip`. Read its README before
importing. Keep the archive and any extracted source outside this repository.

The [Polish](../public/data/recipes.pl.json) and [English](../public/data/recipes.en.json)
catalogues are byte-for-byte copies of the files with the same names in the
archive’s `data/` directory. Each is a JSON array of 55 recipes. Pair them by
`number` because names and array positions can differ.

| Field         | Meaning                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------- |
| `number`      | Stable integer identifier shared across languages, initially 1–55.                                |
| `name`        | Recipe name. A trailing `*` marks a variation on a classic.                                       |
| `category`    | Localized category label.                                                                         |
| `ingredients` | Display text, usually separated by middle dots (`·`). Liquids default to millilitres per serving. |
| `method`      | Preparation instructions, including glassware where supplied.                                     |
| `taste`       | Localized description of the flavor.                                                              |
| `garnish`     | Finishing touch for the drink.                                                                    |
| `image`       | Shared filename stem for `artwork/cocktails/<image>.webp` in the export.                          |

The [Italian catalogue](../public/data/recipes.it.json),
[quiz](../public/data/quiz.it.json) and [guide](../public/data/guides.it.json)
are translations of the English content. Italian uses the English cocktail
names, quantities, units and serving guidance. The original export contains
only Polish and English. Use **Whisky** for the generic Italian base and
keep **Whiskey** in cocktail names and specific spirit designations.

Recipes 51–55 retain comma-separated ingredients and empty `garnish` fields.
Their editorial taste descriptions reuse the localized wording from recipe 7
for Mint Julep and recipe 28 for the four herbal and citrus drinks.

Preserve the ingredient text, counts and explicit units. Use the supplied
serving and variation guidance. Never invent translations, quantities or
structured ingredient data. The 55 recipes intentionally share 25 watercolors.
The [cocktail artwork](../public/artwork/cocktails/) contains square display
copies of the 25 referenced originals. The unedited WebPs are in the export.
The display files crop or pad the source canvas around the painted area.
The longest painted side fills about 86% of each square, and the painted
pixels keep their original resolution. CSS sets the display size. The
illustrations use empty alternative text because adjacent labels identify them.

The menu, language label, loading message, recipe labels and notes in
[`language.js`](../public/assets/language.js) come from the export’s
`reference/ui.pl.json` and `reference/ui.en.json`. The Italian strings are
translations of the English ones. The serving guidance differs between Polish
and English. Preserve each version as supplied. The empty state refers to
the catalogue itself, and the error message offers a retry button. The export’s
variant note starts with an asterisk, which the interface omits.

### Coffee cocktails

[Coffee recipes](../public/data/coffee.json) extend the original catalogue with
four illustrated entries in Polish, English and Italian. Choose **Coffee** and
**Whiskey** together for recipes 56, 57 and 59. The serving notes for 57 and 59 keep
the published US fluid ounces. Descriptions and taste tags are editorial.

- 56 follows the IBA [Irish Coffee](https://iba-world.com/iba-cocktail/irish-coffee/).
- 57 follows the Four Roses [Bourbon Espresso Martini](https://www.fourrosesbourbon.com/cocktails/bourbon-espresso) with bourbon listed generically.
- 58 follows the IBA [Espresso Martini](https://iba-world.com/iba-cocktail/espresso-martini/).
- 59 follows [Coffee Old Fashioned from Difford’s Guide](https://www.diffordsguide.com/cocktails/recipe/11939/coffee-old-fashioned).

The four [coffee illustrations](../public/artwork/coffee/) are AI-generated
for Miscelato and saved as square transparent PNGs.

### Cola cocktails

The first two [cola recipes](../public/data/cola.json) follow the IBA specifications for
[Cuba Libre](https://iba-world.com/iba-cocktail/cuba-libre/) (60) and
[Long Island Iced Tea](https://iba-world.com/iba-cocktail/long-island-iced-tea/) (61).
The former uses 120 ml of cola. The latter uses cola to top up the glass.
Whiskey & Cola (62) follows [Jameson](https://www.jamesonwhiskey.com/en-gb/cocktail-recipes/whiskey-and-coke/)
and keeps its serving of one measure of whiskey. Batanga (63) follows
[Olmeca](https://olmecatequila.com/cocktail/batanga-3/) and allows lime or lemon juice.

All four share an AI-generated [highball watercolor](../public/artwork/cola.png)
and the **Cola** flavor tag. Add **Tequila** to find recipes 61 and 63.

### Tropical drinks

The [tropical collection](../public/data/tropical.json) features passion fruit.
Recipes 64–68 contain alcohol. Select **Alcohol-free** under alcohol base to
find 69–71. All eight have the **Tropical** flavor tag and individual
[AI-generated watercolors](../public/artwork/tropical/).

Pornstar Martini (68) combines vodka and passion fruit with a prosecco chaser.
Quantities and flavor tags are editorial. Its AI-generated
[watercolor](../public/artwork/tropical/pornstar-martini.png) shows the
passion fruit garnish and the prosecco chaser.

### Non-alcoholic cocktails

The first [four variations](../public/data/mocktails.json) (72–75) reuse the proportions
of recipes 49–52. Sparkling white grape juice replaces prosecco in the
Bellini and Mimosa. Still water replaces gin in the Basil Smash, and extra soda
water replaces rum in the Mojito. Select **Alcohol-free** under alcohol base
to see all ten alcohol-free drinks, including the three tropical recipes.

Grape Tea Smash (76) replaces the gin in recipe 4 with chilled green tea.
Virgin Caribbean Sunset (77) replaces the rum and aperitivo in recipe 25 with
grapefruit juice. Coconut Sunrise (78) uses coconut water in place of Malibu
and rum in recipe 29.

Each non-alcoholic drink has a distinct AI-generated watercolor, stored as a
square lossless WebP in [cocktails](../public/artwork/cocktails/). All three
languages use the same illustration for each recipe number.

Recipes 74 and 75 use localized flavor tags for display and search because
their taste fields are empty.

### Alcohol base and flavor

[`filters.json`](../public/data/filters.json) contains editorial metadata for
the alcohol base and flavor filters. The
`labels` object names the controls. The `bases` and `flavors` dictionaries
give each option a language-independent key and Polish, English and Italian labels.
Look up `recipes` by the decimal string of the recipe number in any
catalogue. Each entry lists the applicable keys for both controls.

Recipes with `"bases": ["alcoholFree"]` get a crossed-glass seal in the catalogue
and quiz. Tropical Ginger Fizz uses this seal because its ginger beer has no
specified ABV. Set `"zeroAlcohol": true` only for verified 0.0% recipes to
show the numeric seal instead.

Base tags describe the main alcohols in the drink. A mixed base can have
several tags, as in gin and aperitivo for Enzoni. A supporting ingredient
such as the cognac in recipe 10 need not count as a base. Whiskey includes
bourbon. Aperitivo includes Aperol and Campari.

Flavor tags group the supplied taste descriptions. For example, bittersweet
matches both sweet and bitter, juniper falls under herbal, and lemon, lime
and orange fall under citrus. The presence of lemon juice alone does not
give a drink a citrus tag.

An empty flavor list leaves a recipe available when no flavor is selected.
The descriptions for 12 (velvety),
19 (fragrant), 32 (wine), 36 (wine finish) and 39 (almond) remain searchable
but have no close match among the twelve flavor options.

### Quiz content

Open **Quiz** in the catalogue navigation bar. The dialog shows four answers
in a two-by-two grid. Choose one answer to advance, or use
**Previous question** to change your last choice. Tab moves between
buttons and Enter or Space selects an answer.
Answer hover styling is shown only on devices that support hover; keyboard
focus remains visible on all devices.
Each attempt draws 12 distinct questions from a pool of 20. The quiz shuffles
each question’s four answers independently. Going back, closing the quiz
or switching languages preserves both orders and your progress.
Choose **Reset quiz** during a round or **Try again** after the result to
start a fresh draw. Both buttons have a circular arrow. Reloading also starts a new round.
After question twelve, a loading indicator appears briefly before the result
shows your cocktail and its watercolor.
Choose **View recipe** to read the full recipe inside the quiz, even if
your filters exclude it. Escape closes the recipe first, then the quiz.
The close button returns focus to **Quiz** with your search and selections intact.

The [Polish](../public/data/quiz.pl.json) and [English](../public/data/quiz.en.json)
files contain twenty questions each. The title, recipe and retry button labels,
questions 1–3 and the four original outcomes come unchanged from the corresponding
`reference/ui.*.json` in the export. Questions 4–20 are original additions
for Miscelato, written in Polish and English. The
[Italian quiz](../public/data/quiz.it.json) is translated from English.

Each question starts with a prompt followed by four answers. Keep questions
and answers aligned by position across languages. In JSON order, the answers vote
for Aperol Spritz (46), Gin Basil Smash (51), New York Sour (36) and
Gimlet (41). Each outcome contains the recipe number and localized result
text. Run `node --test tests/quiz-content.test.mjs` to check the content.

[`scoreQuiz(quiz, answers)`](../public/assets/quiz.js) takes one zero-based
JSON answer index per question in the order shown. It returns the recipe number
and localized text as a pair. Rank choices by votes, breaking ties by first
appearance. The leader wins outright with seven or more votes or when the
runner-up has fewer than three. Otherwise, use the two highest-ranked
choices in rank order as the key in `blends` across all three
languages. Each blend has its own personality description tied to a detail
from the recommended recipe.

| Choices | Cocktail        |
| ------- | --------------- |
| 01      | Mojito          |
| 02      | Bellini         |
| 03      | Garibaldi       |
| 12      | Whiskey Smash   |
| 13      | Southside       |
| 23      | Sidecar         |
| 10      | Grape Gin Smash |
| 20      | Campari Spritz  |
| 30      | Mimosa          |
| 21      | Mint Julep      |
| 31      | Daiquiri        |
| 32      | Whiskey Sour    |

Run `node --test tests/quiz-scoring.test.mjs` to check scoring.

### Bar guide content

Choose **Bar guide** in the top navigation, then select a topic to read
its entries. Switching languages keeps the same topic. Press Escape or
choose **Back to menu** at the top or bottom to return to the catalogue.
Your search, filter selections and quiz progress stay in place.
If the basket is open, Escape closes its active dialog first. Press Escape
again after closing the basket to leave the guide.

The [Polish](../public/data/guides.pl.json) and [English](../public/data/guides.en.json)
files extend `reference/guides.pl.json` and
`reference/guides.en.json` from the export. The
[Italian guide](../public/data/guides.it.json) is translated from English.
Each file uses localized section
titles as keys. Within each section, `entries` maps localized names to objects
with a `text` description. The five sections have the same order in all three
languages and contain 30 entries in total per language.

Base spirits and Liqueurs and wines each share one section illustration.
Garnishes, Bar tools and Glassware and ice have one illustration per entry.
Each `image` value names one of the [24 guide watercolors](../public/artwork/guides/)
without the `.webp` extension. Eighteen are square display copies from the export.
Six new entries pair original descriptions in all three languages with AI-generated
watercolors for coffee beans, lime wedges, lemon or orange wedges, pineapple,
chili salt and mint. The 12 garnish files have cream backgrounds. An SVG filter makes
the pale paper transparent in the guide.
When checking **Garnishes** at both widths, look for a continuous page
background around each glass and check that stems and picks remain visible.
Run `node --test tests/guides.test.mjs tests/watercolors.test.mjs` to check
the content, image mappings, file inventory and square image dimensions.

## Development

The site uses native HTML, CSS, ES modules and JSON under `public/`, with
relative paths for GitHub Pages project URLs. It requires no build, framework, CDN or runtime
dependency.

### Local preview

Use Node.js 24.2 or newer in the 24.x series. From the repository root run

```sh
npm start
```

Open [Miscelato](http://127.0.0.1:8000/miscelato/) in your browser.
Opening `public/index.html` directly shows setup instructions because browsers
can block module and JSON requests over `file://`. No install step is needed.

The preview listens on the loopback interface and serves the public files
from `public/` under a project subpath. Refresh after edits. Restart after
adding files. Press Ctrl+C to stop. If port 8000 is busy, run
`PORT=8001 npm start` in a POSIX shell and use the URL it prints.

### Checks

[EditorConfig](../.editorconfig) sets UTF-8, LF line endings, two-space
indentation and a final newline in supporting editors. It preserves trailing
spaces in Markdown so intentional hard line breaks survive editor saves.

Run `npm ci` to install the development tools. Use `npm run lint` to check
JavaScript with ESLint and `npm run format:check` to check formatting with
Prettier. Recipe and guide data under `public/data/` stays unchanged by
formatting. Run `npm test` to run the tests and check the entry script syntax.
The [GitHub Actions check workflow](../.github/workflows/checks.yml) installs
the development tools and runs lint and tests on Node.js 24 for pushes and
pull requests. It has read-only access to repository contents. The
[release and Pages workflow](../.github/workflows/deploy.yml) runs lint and
tests on pushes to `main`, then uses [`scripts/release.mjs`](../scripts/release.mjs)
to derive the next `vMAJOR.MINOR.PATCH` tag from Conventional Commits since the
latest tag (`fix:` patch, `feat:` minor, `!` or `BREAKING CHANGE:` major;
the first release starts from `v0.0.0`). It creates a GitHub release and
publishes `public/` only when a release is created. Its manual trigger
redeploys the latest tag from `main`. Set Pages' build and deployment source to **GitHub Actions** in the
repository settings. The [Vercel preview workflow](../.github/workflows/preview.yml)
deploys the tested commit after the checks workflow succeeds on a same-repository
pull request. It needs a `VERCEL_TOKEN` Actions secret; Vercel preview URLs are
protected by team sign-in. Vercel posts the preview link on the pull request;
the workflow also records it in the Actions step summary.
The preview test briefly opens a local port to check the page, assets and
all three catalogues.

Run `node --test` from the repository root with Node.js 24. The built-in
test runner needs no dependency installation. The tests check that each
language contains every number from 1 to 55 exactly once, that all fields
follow the rules above and that paired image keys match regardless of order.
They also check the two source catalogues against the exact set of artwork filenames
and verify the WebP headers and declared sizes.

Run `node --test tests/filter-mappings.test.mjs` to check the filter data
alone. The tests compare recipe numbers across all three languages, check the
localized labels and tag lists, and enforce the documented flavor exceptions.

Follow [AGENTS.md](../AGENTS.md) for the one-commit workflow. Run
`node --check public/assets/app.js` to check the entry script. Check visible
changes at narrow and wide widths in Polish, English and Italian. Open recipe 33
mid-list and switch Polish → English → Italian → Polish. Check that the recipe stays expanded
at the same viewport position, including while a delayed translation loads.
Repeat with the keyboard and reload to verify the saved language. Simulate
a delayed initial response, an empty array and an HTTP error to check
loading, empty and retry states.

Check the compact filters with all three groups open. Tab to **Gin**, press
Space and verify that the whole button shows focus and selection without
a visible checkbox. Select **Citrus** and **Gin and citrus**, switch languages and check all three
choices. Reset and confirm all 78 recipes return. At phone widths, check
that options wrap without scrolling sideways and remain at least 44px tall.

Check short and tall glasses in thumbnails, expanded recipes, the quiz
result and the guide. Look for clearance around bases, stems and garnishes.
Controls, focus outlines, image frames and the quiz panel share the 12px
`--radius` setting in [style.css](../public/assets/style.css).

## Scope review

The current scope is complete in Polish, English and Italian.

| Area                            | Coverage                                                                                 |
| ------------------------------- | ---------------------------------------------------------------------------------------- |
| [Catalogue](#content)           | 78 recipes, 45 illustrations, text search and combined base, flavor and category filters |
| [Quiz](#quiz-content)           | 12 of 20 questions, 16 outcomes and access to the winning recipe regardless of filters   |
| [Bar guide](#bar-guide-content) | Five sections, 30 entries per language and 24 watercolors                                |

Personal recipes remain deferred.

### Check progress across views

Use the [local preview](#local-preview) at narrow and wide widths. Start
with a fresh page in Polish and no filters.

In each language, scroll down several sections and back up. Check the
navigation behavior described above, then use Shift+Tab to reach the bar
from the first control below it. Verify the focused item is visible.
Activate the back-to-top link with Enter and confirm the page returns to
the beginning. Return to Polish for the following checks.

1. Search for `Enzoni`. Confirm that four recipes match. Open the quiz and
   choose the first answer to reach question 2. Check that the progress bar
   advances from 1/12 to 2/12 alongside the question count.
2. Close the quiz. Open **Przewodnik**, select **Akcesoria barmańskie** and switch to
   **English**. Confirm that **Bar tools** remains selected.
3. Press Escape. Check that the search still shows `Enzoni` with four matches.
   Reopen the quiz, verify question 2 is shown and close it again.
4. Reopen **Bar guide**, check that **Bar tools** is selected and switch
   to **Polish**. Return to the menu and reopen the quiz.
5. Check that the bar still shows 2/12. Go back one question and confirm
   it returns to 1/12. Answer again, then reset and verify 1/12. Finish
   the quiz and check that the bar fills on
   question 12, gives way to a loading indicator before the result and resets
   to 1/12 on retry.
