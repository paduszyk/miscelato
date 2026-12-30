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

## Reviewed mappings for recipes 1–50

[Recipe quantities](../public/data/recipe-ingredients.json) use recipe numbers
as keys. Each row maps ingredient IDs to amounts per serving. Look up the
unit in the [ingredient dictionary](../public/data/ingredients.json).
For example, recipe 1 uses 30 ml of gin and 5 grapes.

Language fields record exact source terms for verification. Polish uses both
`winogron` and `winogrona` for grapes, so that entry accepts both forms.
Source terms may be abbreviated or inflected. They need review before use
as standalone shopping labels.

Recipes 51–63 are pending. Treat an absent mapping as unsupported, never as
an empty list. Mixed units will need a way to specify the unit per amount.
