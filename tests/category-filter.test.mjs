import assert from "node:assert/strict";
import test from "node:test";
import { filterRecipes, groupRecipes } from "../public/assets/catalogue.js";
import filters from "../public/data/filters.json" with { type: "json" };
import coffee from "../public/data/coffee.json" with { type: "json" };
import pl from "../public/data/recipes.pl.json" with { type: "json" };
import en from "../public/data/recipes.en.json" with { type: "json" };
import it from "../public/data/recipes.it.json" with { type: "json" };

function memberships(recipes) {
  return Array.from(groupRecipes(recipes).values(), entries =>
    entries.map(recipe => recipe.number).sort((a, b) => a - b),
  ).sort(([a], [b]) => a - b);
}

for (const [language, originals] of Object.entries({ pl, en, it })) {
  const recipes = originals.concat(coffee[language]);
  test(`category selections cover the same recipes across languages (${language})`, () => {
    assert.deepEqual(memberships(recipes), memberships(en.concat(coffee.en)));
    assert.ok(filters.labels.categories[language]);
  });

  test(`filterRecipes includes either selected category in catalogue order (${language})`, () => {
    const categories = new Set(
      recipes.filter(r => [56, 1].includes(r.number)).map(r => r.category),
    );
    const matches = filterRecipes(recipes, filters.recipes, "", new Set(), new Set(), categories);
    assert.deepEqual(
      matches.map(r => r.number),
      [1, 2, 3, 4, 5, 56, 57, 58, 59],
    );
  });
}

test("filterRecipes combines category with search, base and flavor", () => {
  const category = en.find(r => r.number === 46).category;
  const matches = filterRecipes(
    en,
    filters.recipes,
    "spritz",
    new Set(["prosecco"]),
    new Set(["sweet"]),
    new Set([category]),
  );
  assert.deepEqual(
    matches.map(r => r.number),
    [46],
  );
});
