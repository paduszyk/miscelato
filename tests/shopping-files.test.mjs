import assert from "node:assert/strict";
import test from "node:test";
import {
  createList,
  createParty,
  setServings,
  partyInventory,
} from "../public/assets/shopping-state.js";
import {
  createShoppingFile,
  readShoppingFile,
  parseShoppingJSON,
  serializeShoppingJSON,
} from "../public/assets/shopping-files.js";

const guest = () => setServings(createList("Łucja 🍋"), 59, 3);
test("files preserve identities, timestamps, names and inventory", async () => {
  const party = createParty("Festa", [guest(), guest()]);
  for (const record of [createList(), guest(), createParty(), party]) {
    const file = createShoppingFile(record);
    assert.equal(file.type, "application/json");
    assert.equal(file.name, `${record.format}-${record.id}.json`);
    const restored = await readShoppingFile(file);
    assert.deepEqual(restored, record);
    assert.notEqual(restored, record);
  }
  assert.deepEqual(
    partyInventory(parseShoppingJSON(serializeShoppingJSON(party))),
    partyInventory(party),
  );
});

test("new catalogue drinks survive personal and party JSON round trips", () => {
  const list = Array.from({ length: 14 }, (_, i) => i + 64).reduce(
    (record, id) => setServings(record, id, 2),
    createList("Guest"),
  );
  const party = createParty("Party", [list]);
  for (const record of [list, party]) {
    assert.deepEqual(parseShoppingJSON(serializeShoppingJSON(record)), record);
  }
  assert.deepEqual(
    partyInventory(party),
    partyInventory(parseShoppingJSON(serializeShoppingJSON(party))),
  );
});

test("reject malformed files, unsupported versions and invalid metadata", async () => {
  await assert.rejects(readShoppingFile(new File(["{"], "broken.json")), SyntaxError);
  const list = guest();
  for (const patch of [
    { version: 2 },
    { format: "unknown" },
    { id: "" },
    { name: null },
    { createdAt: "2026-02-30T00:00:00.000Z" },
    { updatedAt: 123 },
    { extra: true },
    { drinks: null },
  ]) {
    const invalid = { ...list, ...patch };
    assert.throws(() => serializeShoppingJSON(invalid), TypeError);
    assert.throws(() => parseShoppingJSON(JSON.stringify(invalid)), TypeError);
  }
});

test("one invalid guest rejects the entire party", () => {
  const list = guest();
  const party = createParty("Party", [list]);
  const invalid = guest();
  const reject = other =>
    assert.throws(() => parseShoppingJSON(JSON.stringify({ ...party, guests: [list, other] })));
  reject(list);
  reject(party);
  reject({ ...invalid, version: 2 });
  reject({ ...invalid, drinks: [...invalid.drinks, ...invalid.drinks] });
  for (const drink of [
    { recipeId: 79, servings: 1 },
    { recipeId: 1, servings: 0 },
    { recipeId: 1, servings: "2" },
    null,
  ]) {
    reject({ ...invalid, drinks: [drink] });
  }
  const large = () => ({
    ...createList(),
    drinks: [{ recipeId: 1, servings: 200_000_000_000_000 }],
  });
  assert.throws(() => serializeShoppingJSON({ ...party, guests: [large(), large()] }), RangeError);
});

test("the serving limit applies per recipe and guest, including file imports", async () => {
  const full = setServings(setServings(guest(), 59, 99), 1, 99);
  assert.throws(() => setServings(full, 59, 100), RangeError);
  const party = createParty("", [full, setServings(guest(), 59, 99)]);
  assert.deepEqual(await readShoppingFile(createShoppingFile(party)), party);
  full.drinks[0].servings = 100;
  for (const record of [full, createParty("", [full])]) {
    assert.deepEqual(parseShoppingJSON(JSON.stringify(record)), record);
    await assert.rejects(readShoppingFile(createShoppingFile(record)), RangeError);
  }
});
