import assert from "node:assert/strict";
import test from "node:test";
import { calculateShoppingList as calculate } from "../public/assets/shopping-list.js";
import recipes from "../public/data/recipe-ingredients.json" with { type: "json" };

const drink = (recipeId, servings = 1) => ({ recipeId, servings });

test("shared orders give the same inventory as one combined order", () => {
  const guests = [[drink(1)], [drink(1), drink(2)]];
  const result = calculate(guests.flat());
  assert.deepEqual(result, calculate([drink(1, 2), drink(2)]));
  assert.deepEqual(result, [
    { id: "gin", unit: "ml", amount: 90 },
    { id: "aperitivo", unit: "ml", amount: 85 },
    { id: "lemon-juice", unit: "ml", amount: 60 },
    { id: "agave-syrup", unit: "ml", amount: 10 },
    { id: "grapes", unit: "piece", amount: 15 },
    { id: "lychee-liqueur", unit: "ml", amount: 15 },
  ]);
});

test("fractional amounts reduce exactly and units remain distinct", () => {
  const rows = calculate([drink(59), drink(59, 2), drink(54, 3), drink(57)]);
  assert.deepEqual(rows.slice(0, 3), [
    { id: "straight-rye-50", unit: "fl oz", amount: 4 },
    { id: "galliano-espresso", unit: "fl oz", amount: 2 },
    { id: "angostura-orange", unit: "dash", amount: 6 },
  ]);
  assert.equal(rows.find(row => row.id === "lemon").amount, "3/2");
  assert.deepEqual(
    rows.filter(row => row.id === "simple-syrup"),
    [
      { id: "simple-syrup", unit: "ml", amount: 45 },
      { id: "simple-syrup", unit: "fl oz", amount: "1/2" },
    ],
  );
});

test("top-ups survive measured totals and alternatives count once", () => {
  const rows = calculate([drink(61), drink(61), drink(63, 2)]);
  assert.deepEqual(
    rows.filter(row => row.id === "cola"),
    [
      { id: "cola", unit: null, amount: null },
      { id: "cola", unit: "ml", amount: 300 },
    ],
  );
  assert.deepEqual(
    rows.find(row => row.id === "lime-or-lemon"),
    { id: "lime-or-lemon", unit: "ml", amount: 30, choices: ["lime-juice", "lemon-juice"] },
  );
  assert.equal(rows.find(row => row.id === "lemon-juice").amount, 50);
  assert.ok(!rows.some(row => row.id === "lime-juice"));
});

test("new drinks combine measured and unmeasured ingredients without inventing quantities", () => {
  const rows = calculate([drink(67, 2), drink(68), drink(70, 2), drink(71)]);
  assert.deepEqual(
    rows.find(row => row.id === "pineapple-juice"),
    {
      id: "pineapple-juice",
      unit: "ml",
      amount: 420,
    },
  );
  assert.deepEqual(
    rows.find(row => row.id === "fresh-mint"),
    {
      id: "fresh-mint",
      unit: null,
      amount: null,
    },
  );
  assert.deepEqual(
    rows.find(row => row.id === "mint"),
    {
      id: "mint",
      unit: "leaf",
      amount: 16,
    },
  );
  assert.deepEqual(
    rows.find(row => row.id === "passion-fruit-pulp"),
    {
      id: "passion-fruit-pulp",
      unit: "piece",
      amount: 2,
    },
  );
});

test("empty and full catalogue inventories round-trip through JSON", () => {
  assert.deepEqual(calculate([]), []);
  const rows = calculate(Object.keys(recipes).map(id => drink(Number(id))));
  assert.deepEqual(JSON.parse(JSON.stringify(rows)), rows);
  assert.equal(rows.length, 71);
});

test("invalid inputs and overflowing totals fail without returning partial lists", () => {
  assert.throws(() => calculate(null), TypeError);
  for (const id of [79, "1", "__proto__"])
    assert.throws(() => calculate([drink(1), drink(id)]), RangeError);
  for (const count of [0, -1, 1.5, "2", Infinity, Number.MAX_SAFE_INTEGER])
    assert.throws(() => calculate([drink(1, count)]), RangeError);
});
