import assert from "node:assert/strict";
import test from "node:test";
import {
  checklistText,
  clearProgress,
  describeItem,
  groups,
  remainingChecks,
} from "../public/assets/checklist.js";
import { calculateShoppingList } from "../public/assets/shopping-list.js";
import ingredients from "../public/data/ingredients.json" with { type: "json" };
import recipes from "../public/data/recipe-ingredients.json" with { type: "json" };

test("every inventory item appears in exactly one localized group", () => {
  const ids = groups.flatMap(group => group.ids.split(" "));
  assert.deepEqual(ids.sort(), Object.keys(ingredients).sort());
  const rows = calculateShoppingList(
    Object.keys(recipes).map(id => ({ recipeId: Number(id), servings: 1 })),
  );
  for (const language of ["pl", "en", "it"]) {
    for (const group of groups) assert.ok(group[language]);
    for (const row of rows) {
      const [name, quantity] = describeItem(row, language);
      assert.ok(name);
      assert.equal(Boolean(quantity), row.amount !== null);
    }
  }
});

test("mixed units, top-ups and scaled lemons have distinct labels", () => {
  const rows = calculateShoppingList([54, 57, 60, 61].map(recipeId => ({ recipeId, servings: 2 })));
  const labels = id => rows.filter(r => r.id === id).map(r => describeItem(r, "en"));
  assert.deepEqual(labels("lemon"), [["Lemon", "1"]]);
  assert.deepEqual(labels("cola"), [
    ["cola", "240 ml"],
    ["cola to top up", ""],
  ]);
  assert.deepEqual(labels("simple-syrup"), [
    ["simple syrup", "90 ml"],
    ["simple syrup", "1 fl oz"],
  ]);
});

test("retain only requirements covered by prior checks, including exact fractions", () => {
  const id = "bourbon";
  const key = unit => JSON.stringify([id, unit]);
  const old = new Map([
    [key("ml"), 60],
    [key("fl oz"), "3/2"],
    ["removed", 1],
  ]);
  const rows = [
    { id, unit: "ml", amount: 120 },
    { id, unit: "fl oz", amount: "4/3" },
  ];
  assert.deepEqual(remainingChecks(rows, old), new Map([[key("fl oz"), "4/3"]]));
  assert.equal(remainingChecks(rows, new Map([[key("ml"), "1/0"]])).size, 0);
});

test("counted units follow the serving total", () => {
  const measure = amount => describeItem({ id: "jameson", amount, unit: "measure" }, "pl")[1];
  assert.deepEqual([1, 2, 5].map(measure), ["1 miarka", "2 miarki", "5 miarek"]);
});

test("plain text keeps checked and unmeasured items separate in each language", () => {
  const rows = [
    { id: "cola", amount: 240, unit: "ml" },
    { id: "cola", amount: null, unit: null },
  ];
  const checked = new Map([[JSON.stringify(["cola", "ml"]), 240]]);
  assert.equal(
    checklistText(rows, "en", checked),
    "Shopping list\n\nMixers & coffee\n☑ cola 240 ml\n☐ cola to top up",
  );
  assert.match(checklistText(rows, "it", checked), /☐ cola per completare$/);
  assert.match(checklistText(rows, "pl", checked), /☐ cola do uzupełnienia$/);
});

test("clearing checklist progress targets only the active format and reports failures", () => {
  const record = { format: "miscelato-party" };
  const removed = [];
  assert.ok(clearProgress(record, { localStorage: { removeItem: key => removed.push(key) } }));
  assert.deepEqual(removed, ["miscelato.checks.miscelato-party"]);
  assert.equal(clearProgress(record, {}), false);
});
