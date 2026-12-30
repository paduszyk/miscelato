# Shopping list ingredient audit

The original recipes (1–55), coffee (56–59) and cola (60–63) contain 243
ingredient entries per language across 63 drinks. This count excludes method,
garnish and serving notes. Recipes 51–55 use commas. All others use middle dots.

Run `node --test tests/shopping-audit.test.mjs` when the catalogue changes.
The audit matches recipes by number and compares leading numeric tokens in
display order. All three languages agree on those tokens. This check cannot
verify that the names, units or nonnumeric quantities mean the same thing.

## Cases to review before combining guest lists

| Recipes | Evidence and proposed handling                                                                                                                                        |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–50    | Bare liquid amounts are ml per serving, including egg white in 36–40. Count grapes in 1–5, 31–35 and 45 separately from garnish.                                      |
| 51–55   | Preserve explicit ml and count basil or mint leaves. Keep crushed ice (53) unquantified. Two servings of 54 require one whole lemon for cutting, separate from juice. |
| 56, 58  | Keep teaspoons of sugar and individual strong espressos separate from liquid volumes.                                                                                 |
| 57, 59  | Preserve fractional fl oz exactly. Three servings of 59 require 4 fl oz rye, 2 fl oz liqueur and 6 dashes. The 50% ABV describes the rye.                             |
| 60–62   | Keep fresh lime juice distinct pending review. Show cola to top up (61) alongside measured cola. Keep Jameson in measures (62).                                       |
| 63      | Present 15 ml lime or lemon juice as one choice per serving. Keep rim salt unquantified.                                                                              |

The four entries without leading numbers are crushed ice, half a lemon,
cola to top up and rim salt. Only the lemon has a specified quantity.

## Mapping and import checks

- Preserve the original JSON. Review each ingredient against all three texts
  before assigning a shared ID. Keep generic rum distinct from white rum and
  generic aperitivo distinct from Aperol and Campari. Review simple syrup
  versus sugar syrup (58) explicitly.
- Resolve imported recipe numbers against the full catalogue. Flag unknown
  numbers. Retain guest selections so updates can replace earlier quantities.
- Combine only reviewed IDs with matching units. Keep garnish and method
  reminders outside measured totals unless separately verified.
- Check a two-guest example with two servings of recipe 1 and one of recipe 2.
  Expect 90 ml gin, 85 ml aperitivo, 60 ml lemon juice, 10 ml agave syrup,
  15 ml lychee liqueur and 15 grapes before garnish.

## Reviewed mappings for recipes 1–77

[Recipe quantities](../public/data/recipe-ingredients.json) use recipe numbers
as keys. Each row maps ingredient IDs to amounts per serving. Look up the
unit in the [ingredient dictionary](../public/data/ingredients.json).
For example, recipe 1 uses 30 ml of gin and 5 grapes.
Recipes 64–77 also use their supplied amounts; bare liquid amounts in
71–72 and 75–77 are treated as ml, as in recipes 1–50. Fresh mint in
67–68 and crushed ice remain unmeasured. Recipe 70 counts the pulp of
one passion fruit separately from passion fruit purée.

Language fields record exact source terms for verification. Polish uses both
`winogron` and `winogrona` for grapes, so that entry accepts both forms.
Source terms may be abbreviated or inflected. They need review before use
as standalone shopping labels.

Whole amounts are positive integers. Fractions use exact strings such as
`"4/3"`. An object with `amount` and `unit` overrides the dictionary unit
for that recipe. Recipe 57 uses fluid ounces for bourbon and simple syrup.
Keep separate totals for each ingredient and unit. Recipe 58 shares the
simple syrup ID because Polish and Italian use the same terms for both syrups.

A `null` amount means an unmeasured requirement. Preserve it alongside any
measured total, especially for cola in recipe 61. A missing recipe mapping
indicates an unsupported recipe. Recipe 63's `lime-or-lemon` has two
`choices` for one 15 ml portion. Keep it unresolved until a juice is chosen.

## Calculating a list

Pass an array of `{ recipeId, servings }` to `calculateShoppingList` in
[shopping-list.js](../public/assets/shopping-list.js). For a party, pass
`guests.flatMap(guest => guest.drinks)` after resolving duplicate guests.
Every selection counts. Unknown recipe numbers, invalid serving counts
and totals above the safe integer limit raise errors.

Rows appear in first-use order with `id`, `unit` and `amount`. Fractions
remain reduced strings. Unmeasured rows have both unit and amount set to
`null`. Identify checklist rows by both ID and unit. A row with `choices`
represents one unresolved requirement. Garnishes are outside this calculation.

## Personal and party records

[shopping-state.js](../public/assets/shopping-state.js) creates version 1
records with a UUID, name and ISO creation and update timestamps. Start with
`createList(name)`. Use the return value of `setServings(list, recipeId, count)`
for each edit. Zero removes a selection. The list keeps its ID across edits.

`createParty(name, guests)` takes a snapshot of complete personal lists.
`setGuests(party, guests)` replaces the roster while preserving the party ID.
Names can repeat. Duplicate list IDs must be resolved before saving a roster.
`partyInventory(party)` derives totals from the current selections. These
in-memory operations expect model records. Validate external files separately.

## Version 1 JSON files

[shopping-files.js](../public/assets/shopping-files.js) provides
`createShoppingFile(record)` and asynchronous `readShoppingFile(file)`.
Use `serializeShoppingJSON` and `parseShoppingJSON` for JSON text.
Files are named by format and ID. Party files include guest names and orders.

Both formats require `format`, `version` (1), `id` (lowercase UUID v4),
`name`, `createdAt` and `updatedAt` (UTC timestamps from `toISOString()`).

- `miscelato-shopping-list` adds `drinks`, an array of unique recipe selections
  such as `{"recipeId": 1, "servings": 2}`.
- `miscelato-party` adds `guests`, an array of complete personal lists with
  distinct IDs. Different guests can select the same recipe.

Validation rejects unknown fields, unsupported versions and invalid selections
on import and export. A single invalid guest rejects the entire party.
Inventory is recalculated from the catalogue. Checklist progress is outside
this version of the file format.

## Merging guest files

Call `mergeShoppingFiles(party, files, resolveConflict)` from
[shopping-merge.js](../public/assets/shopping-merge.js) with a FileList or
array. Personal files contribute one guest. Party files contribute their
guests in order, preserving the destination party's identity and name.

The whole batch is validated before conflict decisions. Matching IDs, names
and selections count once per batch regardless of timestamps or drink order.
Different IDs are independent even when names match. For a changed list with
the same ID, the callback receives copies of `{ current, incoming }` and can
return or resolve to `keep`, `replace`, `copy` (new ID), or `cancel` (whole
batch). No version wins automatically. A copy is independent, so future
imports of the original ID still compare against the original guest.

Use the returned `party` only after the promise resolves. The result also
includes `cancelled` and ordered `changes` with guest IDs and actions.
Cancellation and errors leave the original party untouched.

## Browser storage

Open [shopping-storage.js](../public/assets/shopping-storage.js) once per page
with `openShoppingStorage()`. Its `list` and `party` use separate local storage
keys `miscelato.shopping.list` and `miscelato.shopping.party`. Each holds one
versioned JSON record, including names. Inventory is derived on demand.

Use `read()` for a snapshot and `save(record)` after an edit or successful
import. Invalid edits throw. A false result means the edit is in memory only.
Check `status` for the reason. Retry `unsaved` writes with `save(read())`.
An initial read failure (`unavailable`) or invalid record (`invalid`) blocks
writes for that session to avoid overwriting existing data. Reopen after
restoring access. Explicit `clear()` removes only that record and starts a
new identity. If removal fails it returns false and retains the current state.

## Catalogue basket checks

The navigation badge counts personal servings and disappears at zero.
At 320, 360, 390 and 1280 pixels, compare zero, one and 12 distinct drinks.
The icon should stay centered in its button with the badge clear of the
basket handle. On mobile, verify the basket sits immediately left of the
language buttons, with any spare space between the quiz and basket.
The number beside a selected recipe counts servings. The basket opens on the personal list.
Open the empty basket and check that the highlighted plus sign appears
in the hint. Add a drink and verify the serving total replaces the hint.

Repeat these checks on narrow and wide layouts in Polish, English and Italian.

1. Press Enter then Space on + beside Enzoni. Verify the count reaches two,
   the recipe stays collapsed and the basket stays closed. Try reaching 12,
   then subtract back to two. The basket badge should show two.
2. Open the navigation basket and confirm two servings. Press Escape and
   verify focus returns to the basket icon. Reload and check that two
   servings remain when local storage is available.
3. Search for vodka and switch languages. Open the navigation basket and
   verify Enzoni still has two servings despite being filtered out.
4. Subtract twice. Check the empty message and focus on the top-right ×.
   Press Enter to close the basket and verify the badge is hidden.
   Clear the search and verify Enzoni shows zero with − disabled. Repeat
   from the menu and verify focus moves to + when the count reaches zero.

5. Add Enzoni and Lychee Enzoni. Expand the shopping list. Check that dotted rules appear only between
   ingredients in the same category, including in the party view.
6. Select 12 drinks in total. Check that the badge reads 12. Scroll to the
   bottom of the basket and verify the × stays visible. Check it closes
   both personal and party views and restores focus to the basket icon.

## Party planner checks

Repeat with keyboard controls on narrow and wide layouts in all three languages.

1. Name a personal order, download it and verify the name and servings in JSON.
2. Name a party, add your own drinks, then import the downloaded file together
   with another guest's list. Expect two guests and one skipped duplicate.
3. Change the servings in the first file. Import it again and compare both
   orders. Cancel with Escape and verify the totals stay unchanged. Repeat
   with replacement and check that only the new quantities count.
4. Export the party and reload. Check the roster, remove a guest and restore
   the exported party using Load JSON. Compare the two exports.
5. Try loading a personal order as a party. Expect an error and no roster changes.

## Shopping checklist

The basket groups inventory rows by ingredient ID. Each row keeps its
original unit. A top-up gets a separate checkbox. Alternatives remain one
choice. The progress count tracks checked rows, independent of serving count.

Checkmarks are stored under `miscelato.checks.` followed by the record format.
Each mode keeps one record ID and its checked quantities. A different ID starts
fresh. When recalculating, drop removed items and increases, retain decreases
at the new amount and keep unmeasured items while present. JSON exchange
does not transfer checkmarks.

On narrow and wide layouts in all languages, check gin in a personal Enzoni
order. Add the order to a party and verify the party starts unchecked.
Check it there too and reload. Increase the personal order and verify only
its gin reopens. Replace the party order and verify its gin reopens as well.

Check for equal space above and below the **Copy list** button.
In both modes, press Enter on **Copy list**. Verify that a checkmark and
**Copied** appear inside the button without shifting the list. The original
label should return after two seconds or when a checkbox changes. With
clipboard access blocked, verify that the manual copy field includes the
current checkmarks.

## Keyboard regression check across views

1. Add a drink, open the bar guide and open the basket from the navigation.
2. Choose the option to clear the list. Press Escape once to cancel. Verify
   the order is unchanged and the basket and guide remain open.
3. Press Escape again. The basket should close and keyboard focus should
   return to the basket button with the guide still visible.
4. Press Escape a third time to return to the catalogue. Open the quiz,
   answer a question and open and dismiss the basket. The quiz should
   still show the same question.
