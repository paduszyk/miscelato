import assert from "node:assert/strict";
import test from "node:test";
import { groupRecipes } from "../public/assets/catalogue.js";
import recipes from "../public/data/recipes.pl.json" with { type: "json" };

test("groupRecipes preserves category and recipe order", () => {
  const first = recipes.find(({ number }) => number === 1);
  const second = recipes.find(({ number }) => number === 2);
  const last = recipes.find(({ number }) => number === 55);

  const groups = groupRecipes([second, last, first]);
  assert.deepEqual(
    [...groups],
    [
      [second.category, [second, first]],
      [last.category, [last]],
    ],
  );
});

test("groupRecipes returns no groups for an empty catalogue", () => {
  assert.equal(groupRecipes([]).size, 0);
});

test("groupRecipes rejects malformed catalogue data", () => {
  assert.throws(() => groupRecipes({}), TypeError);
  assert.throws(() => groupRecipes([{ ...recipes[0], name: "" }]), TypeError);
});
