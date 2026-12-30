import assert from "node:assert/strict";
import test from "node:test";
import polish from "../public/data/recipes.pl.json" with { type: "json" };
import english from "../public/data/recipes.en.json" with { type: "json" };
import italian from "../public/data/recipes.it.json" with { type: "json" };
import ingredients from "../public/data/ingredients.json" with { type: "json" };
import recipes from "../public/data/recipe-ingredients.json" with { type: "json" };

test("shopping mappings cover the implicit-unit recipes and use every ingredient", () => {
  assert.deepEqual(
    Object.keys(recipes),
    Array.from({ length: 50 }, (_, i) => String(i + 1)),
  );
  const ids = new Set(Object.values(recipes).flatMap(row => Object.keys(row)));
  assert.deepEqual(ids, new Set(Object.keys(ingredients)));
  for (const [id, entry] of Object.entries(ingredients)) {
    assert.equal(entry.unit, id === "grapes" ? "piece" : "ml", id);
  }
});

for (const [locale, source] of Object.entries({ en: english, pl: polish, it: italian })) {
  test(`shopping quantities and terms match the ${locale} source`, () => {
    const byNumber = new Map(source.map(recipe => [recipe.number, recipe.ingredients]));
    for (const [number, row] of Object.entries(recipes)) {
      const parts = byNumber.get(Number(number)).split(" · ");
      assert.equal(parts.length, Object.keys(row).length, number);
      for (const [id, quantity] of Object.entries(row)) {
        assert.ok(Number.isInteger(quantity) && quantity > 0);
        const terms = [].concat(ingredients[id][locale]);
        const index = parts.findIndex(part => terms.some(term => part === `${quantity} ${term}`));
        assert.notEqual(index, -1, `#${number} ${id} ${quantity}`);
        parts.splice(index, 1);
      }
    }
  });
}
