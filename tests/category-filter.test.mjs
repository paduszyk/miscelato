import assert from "node:assert/strict";
import test from "node:test";
import { categoryOptions, groupRecipes, searchRecipes } from "../docs/assets/catalogue.js";
import polish from "../docs/data/recipes.pl.json" with { type: "json" };
import english from "../docs/data/recipes.en.json" with { type: "json" };

test("categoryOptions preserves category membership across languages and order", () => {
  const pl = groupRecipes(polish);
  const en = groupRecipes(english.toReversed());
  const translated = categoryOptions(en);
  assert.equal(translated.size, 11);
  for (const [id, label] of categoryOptions(pl)) {
    const original = pl.get(label).map(recipe => recipe.number);
    const numbers = en.get(translated.get(id)).map(recipe => recipe.number);
    assert.deepEqual(new Set(numbers), new Set(original));
  }
});

for (const [language, recipes] of [["pl", polish], ["en", english]]) {
  test(`searchRecipes combines category and text filters (${language})`, () => {
    const category = recipes.find(recipe => recipe.number === 1).category;
    const numbers = query => searchRecipes(recipes, query, category).map(recipe => recipe.number);

    assert.deepEqual(numbers(""), [1, 2, 3, 4, 5]);
    assert.deepEqual(numbers("enzoni"), [1, 2, 3]);
    assert.deepEqual(numbers("mojito"), []);
    assert.deepEqual(searchRecipes(recipes, "", ""), recipes);
  });
}
