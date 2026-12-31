import assert from "node:assert/strict";
import test from "node:test";
import { pickRecipe, readFavorites, saveFavorites } from "../public/assets/discovery.js";

test("surprises stay within the results and avoid repeats when possible", () => {
  const a = { number: 1 },
    b = { number: 2 };
  assert.equal(pickRecipe([], 1), undefined);
  assert.equal(pickRecipe([a], 1), a);
  assert.equal(
    pickRecipe([a, b], 1, () => 0),
    b,
  );
  assert.equal(
    pickRecipe([a, b], undefined, () => 0.99),
    b,
  );
});

test("favorites round-trip as stable IDs and tolerate invalid or blocked storage", () => {
  let value = '[2,2,null,"3"]';
  const browser = {
    localStorage: {
      getItem: () => value,
      setItem: (_, data) => {
        value = data;
      },
    },
  };
  assert.deepEqual([...readFavorites(browser)], [2]);
  assert.equal(saveFavorites(browser, new Set([7, 3])), true);
  assert.deepEqual([...readFavorites(browser)], [7, 3]);
  value = "broken";
  assert.equal(readFavorites(browser).size, 0);
  assert.equal(readFavorites({}).size, 0);
  assert.equal(saveFavorites({}, new Set()), false);
});
