import assert from "node:assert/strict";
import test from "node:test";
import {
  createList,
  createParty,
  setGuests,
  setServings,
  partyInventory,
} from "../public/assets/shopping-state.js";

test("serving edits preserve identity and replace or remove one selection", () => {
  const original = createList(" Anna ");
  const first = setServings(original, 1, 2);
  const edited = setServings(setServings(first, 2, 1), 1, 3);
  const final = setServings(edited, 2, 0);
  assert.equal(final.name, "Anna");
  assert.equal(final.id, original.id);
  assert.equal(final.createdAt, original.createdAt);
  assert.deepEqual(original.drinks, []);
  assert.deepEqual(first.drinks, [{ recipeId: 1, servings: 2 }]);
  assert.deepEqual(final.drinks, [{ recipeId: 1, servings: 3 }]);
  assert.equal(setServings(final, 1, 3), final);
  assert.throws(() => setServings(first, 78, 1), RangeError);
  assert.throws(() => setServings(first, 1, -1), RangeError);
});

test("every displayed drink can be added, changed and removed", () => {
  for (let id = 1; id <= 77; id++) {
    const added = setServings(createList(), id, 1);
    const changed = setServings(added, id, 2);
    assert.deepEqual(changed.drinks, [{ recipeId: id, servings: 2 }]);
    assert.deepEqual(setServings(changed, id, 0).drinks, []);
  }
});

test("same-name guests contribute independently across edits, removal and JSON round trips", () => {
  const a = setServings(createList("Alex"), 1, 2);
  const b = setServings(createList("Alex"), 2, 1);
  const party = createParty("Summer", [a, b]);
  const restored = JSON.parse(JSON.stringify(party));
  assert.deepEqual(restored, party);
  const updated = setGuests(restored, [setServings(a, 1, 1), b]);
  const solo = setGuests(updated, [b]);
  assert.equal(solo.id, party.id);
  assert.equal(solo.guests[0].id, b.id);
  b.drinks[0].servings = 10;
  const gin = p => partyInventory(p).find(row => row.id === "gin").amount;
  assert.equal(gin(party), 90);
  assert.equal(gin(updated), 60);
  assert.equal(gin(solo), 30);
  assert.deepEqual(partyInventory(setGuests(solo, [])), []);
});

test("duplicate IDs, invalid guests and combined overflow cannot enter a party", () => {
  const a = createList();
  assert.throws(() => createParty("", [a, setServings(a, 1, 1)]), /Duplicate guest ID/);
  assert.throws(() => createParty("", [createParty()]), TypeError);
  const large = () => setServings(createList(), 1, 200_000_000_000_000);
  assert.throws(() => createParty("", [large(), large()]), RangeError);
});
