import assert from "node:assert/strict";
import test from "node:test";
import { openShoppingStorage as open } from "../public/assets/shopping-storage.js";
import { createParty, setServings, partyInventory } from "../public/assets/shopping-state.js";

function browser() {
  const data = new Map();
  return {
    localStorage: {
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: key => data.delete(key),
    },
  };
}

test("independent records restore guest identities and inventory across sessions", () => {
  const host = browser();
  const { list, party } = open(host);
  assert.equal(list.status, "empty");
  const guest = setServings(list.read(), 59, 3);
  const event = createParty("Summer", [guest]);
  assert.ok(list.save(guest));
  assert.ok(party.save(event));
  host.localStorage.setItem("miscelato.language", "it");
  const restored = open(host);
  assert.deepEqual(restored.list.read(), guest);
  assert.deepEqual(restored.party.read(), event);
  assert.deepEqual(partyInventory(restored.party.read()), partyInventory(event));
  assert.ok(restored.list.clear());
  assert.notEqual(restored.list.read().id, guest.id);
  assert.equal(open(host).list.status, "empty");
  assert.deepEqual(open(host).party.read(), event);
  assert.equal(host.localStorage.getItem("miscelato.language"), "it");
});

test("blocked storage keeps isolated in-memory snapshots", () => {
  const { list } = open({
    get localStorage() {
      throw new Error("blocked");
    },
  });
  const guest = setServings(list.read(), 1, 2);
  assert.equal(list.save(guest), false);
  guest.drinks.length = 0;
  list.read().drinks.length = 0;
  assert.equal(list.status, "unavailable");
  assert.equal(list.clear(), false);
  assert.equal(list.read().drinks[0].servings, 2);
});

test("invalid saved data stays untouched until cleared", () => {
  const host = browser();
  const key = "miscelato.shopping.list";
  for (const raw of ["{", JSON.stringify(createParty()), JSON.stringify({ version: 2 })]) {
    host.localStorage.setItem(key, raw);
    const { list, party } = open(host);
    assert.equal(list.status, "invalid");
    assert.equal(list.save(setServings(list.read(), 1, 1)), false);
    assert.equal(host.localStorage.getItem(key), raw);
    assert.ok(party.save(party.read()));
    assert.ok(list.clear());
    assert.ok(list.save(list.read()));
  }
});

test("invalid edits fail before saving and quota failures can be retried", () => {
  const host = browser();
  const { list } = open(host);
  const initial = list.read();
  list.save(initial);
  assert.throws(() => list.save(createParty()), TypeError);
  assert.throws(() => list.save({ ...initial, drinks: null }), TypeError);
  assert.deepEqual(list.read(), initial);
  const write = host.localStorage.setItem;
  host.localStorage.setItem = () => {
    throw new Error("full");
  };
  const edited = setServings(initial, 1, 2);
  assert.equal(list.save(edited), false);
  assert.equal(list.status, "unsaved");
  assert.deepEqual(open(host).list.read(), initial);
  host.localStorage.setItem = write;
  assert.ok(list.save(list.read()));
  assert.deepEqual(open(host).list.read(), edited);
});
