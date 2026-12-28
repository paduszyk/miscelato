import assert from "node:assert/strict";
import test from "node:test";
import { recipeDetails } from "../docs/assets/catalogue.js";
import { labels } from "../docs/assets/language.js";
import polish from "../docs/data/recipes.pl.json" with { type: "json" };
import english from "../docs/data/recipes.en.json" with { type: "json" };

for (const [language, recipes] of [["pl", polish], ["en", english]]) {
  const text = labels[language];

  test(`recipeDetails preserves quantities and notes for a variant (${language})`, () => {
    const recipe = recipes.find(({ number }) => number === 6);
    const { fields, notes } = recipeDetails(recipe, text);

    assert.deepEqual(fields, [
      [text.ingredients, recipe.ingredients],
      [text.method, recipe.method],
      [text.garnish, recipe.garnish],
    ]);
    assert.deepEqual(notes, [text.portion, text.variant]);
  });

  test(`recipeDetails omits absent garnish and inapplicable variant notes (${language})`, () => {
    const recipe = recipes.find(({ number }) => number === 51);
    const { fields, notes } = recipeDetails(recipe, text);

    assert.deepEqual(fields, [
      [text.ingredients, recipe.ingredients],
      [text.method, recipe.method],
    ]);
    assert.deepEqual(notes, [text.portion]);
  });
}
