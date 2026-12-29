import assert from "node:assert/strict";
import test from "node:test";
import polish from "../public/data/recipes.pl.json" with { type: "json" };
import english from "../public/data/recipes.en.json" with { type: "json" };

const recipeCount = 55;
const textFields = [
  "name", "category", "ingredients", "method", "taste", "garnish", "image",
];

function indexRecipes(recipes, language) {
  assert.ok(Array.isArray(recipes), `${language} catalogue must be an array`);
  assert.equal(recipes.length, recipeCount, `${language} recipe count`);

  const byNumber = new Map();
  for (const recipe of recipes) {
    const { number } = recipe;
    const label = `${language} recipe #${number}`;
    assert.ok(Number.isInteger(number), `${label} needs an integer number`);
    assert.ok(number >= 1 && number <= recipeCount, `${label} is out of range`);
    assert.ok(!byNumber.has(number), `${label} is duplicated`);

    for (const field of textFields) {
      const value = recipe[field];
      assert.equal(typeof value, "string", `${label} needs a string for ${field}`);
      if (number >= 51 && number <= 55 && ["taste", "garnish"].includes(field)) {
        assert.equal(value, "", `${label} has an empty ${field} in the export`);
      } else {
        assert.ok(value.trim(), `${label} has a blank ${field}`);
      }
    }
    byNumber.set(number, recipe);
  }
  return byNumber;
}

function checkPairs(pl, en) {
  const polishByNumber = indexRecipes(pl, "PL");
  const englishByNumber = indexRecipes(en, "EN");
  for (const [number, recipe] of polishByNumber) {
    const translation = englishByNumber.get(number);
    assert.equal(translation.image, recipe.image, `Image mismatch for recipe #${number}`);
  }
}

test("catalogue contains 55 complete bilingual pairs", () => {
  checkPairs(polish, english);
});

test("checkPairs matches translations in a different order", () => {
  checkPairs(polish, english.toReversed());
});

test("checkPairs rejects mismatched image keys", () => {
  const changed = structuredClone(english);
  changed.find((recipe) => recipe.number === 1).image += "-mismatch";
  assert.throws(() => checkPairs(polish, changed), {
    name: "AssertionError",
    message: /^Image mismatch for recipe #1\b/,
  });
});
