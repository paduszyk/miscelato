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
test("show implicit liquid units and preserve counted ingredients", () => {
  for (const [language, liquid, fruit, unit] of [
    ["en", "lemon juice", "grapes", "pcs"],
    ["pl", "cytryna", "winogron", "szt."],
    ["it", "succo di limone", "acini d’uva", "pz."],
  ]) {
    assert.deepEqual(measures(`20 ${liquid} · 5 ${fruit}`, 2, language), [
      ["40 ml", liquid],
      ["10 " + unit, fruit],
    ]);
  }
});
test("distinguish single pieces, leaves and unmeasured items", () => {
  assert.deepEqual(measures("pulp of 1 passion fruit · 8 fresh mint leaves · crushed ice", 1), [
    ["1 pc", "pulp of passion fruit"],
    ["8 pcs", "fresh mint leaves"],
    ["", "crushed ice"],
  ]);
});
