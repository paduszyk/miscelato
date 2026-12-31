import test from "node:test";
import assert from "node:assert/strict";
import { measures } from "../public/assets/bartender.js";

test("scale measures without changing descriptions or unmeasured items", () => {
  assert.deepEqual(measures("1⅓ fl oz rye (50% ABV) · ½ fl oz syrup · 2 dashes · crushed ice", 3), [
    ["4 fl oz", "rye (50% ABV)"],
    ["1½ fl oz", "syrup"],
    ["6", "dashes"],
    ["", "crushed ice"],
  ]);
});
test("handle comma lists and localized halves", () => {
  for (const half of ["half", "mezzo", "pół"])
    assert.deepEqual(measures("25 ml gin, " + half + " lime", 2), [
      ["50 ml", "gin"],
      ["1", "lime"],
    ]);
});
