import assert from "node:assert/strict";
import test from "node:test";
import polish from "../public/data/recipes.pl.json" with { type: "json" };
import english from "../public/data/recipes.en.json" with { type: "json" };
import italian from "../public/data/recipes.it.json" with { type: "json" };
import ingredients from "../public/data/ingredients.json" with { type: "json" };
import recipes from "../public/data/recipe-ingredients.json" with { type: "json" };
import coffee from "../public/data/coffee.json" with { type: "json" };
import cola from "../public/data/cola.json" with { type: "json" };
import tropical from "../public/data/tropical.json" with { type: "json" };
import mocktails from "../public/data/mocktails.json" with { type: "json" };
import vodka from "../public/data/vodka.json" with { type: "json" };

test("shopping mappings cover the catalogue and use every ingredient", () => {
  assert.deepEqual(
    Object.keys(recipes),
    Array.from({ length: 78 }, (_, i) => String(i + 1)),
  );
  const ids = new Set(Object.values(recipes).flatMap(row => Object.keys(row)));
  assert.deepEqual(ids, new Set(Object.keys(ingredients)));
  assert.deepEqual(ingredients["lime-or-lemon"].choices, ["lime-juice", "lemon-juice"]);
  assert.equal(recipes[63]["lime-or-lemon"], 15);
  assert.equal(recipes[54].lemon, "1/2");
  assert.equal(recipes[61].cola, null);
});

const countUnits = {
  grapes: "piece",
  lemon: "piece",
  mint: "leaf",
  basil: "leaf",
  sugar: "teaspoon",
  "strong-espresso": "shot",
  "angostura-orange": "dash",
  jameson: "measure",
  jalapeno: "slice",
  "passion-fruit-pulp": "piece",
};
const fractions = { "1/2": "½", "3/2": "1½", "4/3": "1⅓", "2/3": "⅔" };

// Reconstruct quantity prefixes independently of the localized ingredient terms.
function prefix(number, id, value, locale) {
  const unit = value?.unit ?? ingredients[id].unit;
  if (value === null) {
    assert.ok(["rim-salt", "crushed-ice", "cola", "fresh-mint"].includes(id));
    return "";
  }
  const amount = value.amount ?? value;
  assert.ok((Number.isInteger(amount) && amount > 0) || Object.hasOwn(fractions, amount));
  const digits = fractions[amount] ?? amount;
  if (Object.hasOwn(countUnits, id)) {
    assert.equal(unit, countUnits[id]);
    return id === "lemon" || id === "passion-fruit-pulp" ? "" : digits + " ";
  }
  assert.ok(unit === "ml" || unit === "fl oz");
  if (number <= 50 || (number >= 71 && number !== 78 && ![73, 74].includes(number))) {
    assert.equal(unit, "ml");
    return digits + " ";
  }
  if (number === 73 && id === "still-water" && locale === "it") return `${digits} ml d’`;
  return `${digits} ${unit} ${locale === "it" ? "di " : ""}`;
}

for (const [locale, source] of Object.entries({ en: english, pl: polish, it: italian })) {
  test(`shopping quantities and terms match the ${locale} source`, () => {
    const catalogue = [
      ...source,
      ...coffee[locale],
      ...cola[locale],
      ...tropical[locale],
      ...mocktails[locale],
      ...vodka[locale],
    ];
    const byNumber = new Map(catalogue.map(recipe => [recipe.number, recipe.ingredients]));
    assert.equal(byNumber.size, catalogue.length);
    assert.deepEqual(
      [...byNumber.keys()].sort((a, b) => a - b),
      Object.keys(recipes).map(Number),
    );
    for (const [number, row] of Object.entries(recipes)) {
      const parts = byNumber.get(Number(number)).split(/ · |, /);
      assert.equal(parts.length, Object.keys(row).length, number);
      for (const [id, quantity] of Object.entries(row)) {
        const terms = [].concat(ingredients[id][locale]);
        const start = prefix(Number(number), id, quantity, locale);
        const index = parts.findIndex(part => terms.some(term => part === start + term));
        assert.notEqual(index, -1, `#${number} ${id} ${start}`);
        parts.splice(index, 1);
      }
    }
  });
}
