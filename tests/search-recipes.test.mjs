import assert from "node:assert/strict";
import test from "node:test";
import { searchRecipes } from "../public/assets/catalogue.js";
import polish from "../public/data/recipes.pl.json" with { type: "json" };
import english from "../public/data/recipes.en.json" with { type: "json" };

for (const [language, recipes, terms] of [
  ["pl", polish, ["enzon", "agawa", "gin i winogrona", "slodko-gorzki"]],
  ["en", english, ["enzon", "agave syrup", "gin and grapes", "bittersweet"]],
]) {
  test(`searchRecipes matches name, ingredients, category and taste (${language})`, () => {
    const enzoni = recipes.find(recipe => recipe.number === 1);
    for (const term of terms) {
      assert.ok(searchRecipes(recipes, term).includes(enzoni), term);
    }
  });
}

test("searchRecipes ignores case, surrounding spaces and Polish diacritics", () => {
  const match = polish.find(recipe => recipe.number === 4);
  for (const term of ["  JAŁOWCOWY  ", "jalowcowy", "JAŁOW"]) {
    assert.deepEqual(searchRecipes(polish, term), [match]);
  }
  assert.deepEqual(
    searchRecipes(polish, "wodka i likiery").map(recipe => recipe.number),
    [16, 17, 18, 19, 20],
  );
  assert.equal(searchRecipes(polish, "WO\u0301DKA I LIKIERY").length, 5);
});

test("searchRecipes restores the entire catalogue for a blank query", () => {
  assert.deepEqual(searchRecipes(polish, "  "), polish);
});

test("searchRecipes treats punctuation literally and excludes preparation and garnish", () => {
  const enzoni = english.find(recipe => recipe.number === 1);
  for (const term of [".*", "muddle", "green grapes"]) {
    assert.deepEqual(searchRecipes([enzoni], term), []);
  }
});
