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
  function numbers(bases, flavors, query = "") {
    const matches = filterRecipes(
      recipes,
      filters.recipes,
      query,
      new Set(bases),
      new Set(flavors),
    );
    return matches.map(recipe => recipe.number);
  }

  test(`filterRecipes matches either flavor and counts each drink once (${language})`, () => {
    assert.deepEqual(numbers([], ["sweet", "bitter"], "spritz"), [46, 47]);
    assert.deepEqual(numbers([], ["sweet", "citrus"], "spritz"), [46, 48]);
  });

  test(`filterRecipes intersects bases, flavors and search (${language})`, () => {
    assert.deepEqual(numbers(["gin", "vodka"], ["citrus"]), [5, 17, 26, 28, 41, 44, 51, 55]);
    assert.deepEqual(numbers(["gin"], ["citrus", "sour"], "gimlet"), [5, 6, 41]);
    assert.deepEqual(numbers(["gin"], ["dry"]), []);
  });

  test(`filterRecipes includes untagged drinks only without a flavor filter (${language})`, () => {
    assert.deepEqual(numbers(["whiskey"], [], "new york sour"), [36]);
    assert.deepEqual(numbers(["whiskey"], Object.keys(filters.flavors), "new york sour"), []);
    assert.deepEqual(numbers(["liqueur"], ["sweet"], "amaretto"), []);
  });
}
