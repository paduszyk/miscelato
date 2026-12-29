import assert from "node:assert/strict";
import test from "node:test";
import { filterRecipes } from "../public/assets/catalogue.js";
import filters from "../public/data/filters.json" with { type: "json" };
import polish from "../public/data/recipes.pl.json" with { type: "json" };
import english from "../public/data/recipes.en.json" with { type: "json" };

for (const [language, recipes] of [
  ["pl", polish],
  ["en", english],
]) {
  function numbers(query, ...bases) {
    return filterRecipes(recipes, filters.recipes, query, new Set(bases)).map(
      recipe => recipe.number,
    );
  }

  test(`filterRecipes combines search and alcohol base (${language})`, () => {
    assert.deepEqual(numbers("spritz", "prosecco"), [46, 47, 48]);
    assert.deepEqual(numbers("spritz", "aperitivo"), [46, 47]);
    assert.deepEqual(numbers("spritz", "gin"), []);
    assert.deepEqual(numbers("spritz"), [46, 47, 48]);
    assert.deepEqual(
      numbers(""),
      recipes.map(recipe => recipe.number),
    );
  });

  test(`filterRecipes matches any selected base without duplicates (${language})`, () => {
    assert.deepEqual(numbers("spritz", "liqueur", "aperitivo"), [46, 47, 48]);
    assert.deepEqual(numbers("spritz", "prosecco", "aperitivo"), [46, 47, 48]);
  });
}

test("filterRecipes uses stable numbers and preserves source order", () => {
  const matches = filterRecipes(english.toReversed(), filters.recipes, "", new Set(["whiskey"]));
  assert.deepEqual(
    matches.map(recipe => recipe.number),
    [54, 53, 39, 36, 33, 15, 14, 13],
  );
});
