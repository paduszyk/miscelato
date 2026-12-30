import assert from "node:assert/strict";
import test from "node:test";
import { createShoppingFile as file } from "../public/assets/shopping-files.js";
import {
  createList,
  createParty,
  partyInventory,
  setServings,
} from "../public/assets/shopping-state.js";
import { mergeShoppingFiles as merge } from "../public/assets/shopping-merge.js";

const guest = () => setServings(createList("Alex"), 1, 1);
const gin = party => partyInventory(party).find(row => row.id === "gin").amount;

test("overlapping party and personal files count each same-name guest once", async () => {
  const a = guest(),
    b = guest();
  const host = createParty("Host");
  const files = [file(a), file(createParty("Other", [a, b])), file(b)];
  const result = await merge(host, files);
  assert.deepEqual(
    result.changes.map(c => c.action),
    ["add", "duplicate", "add", "duplicate"],
  );
  assert.equal(result.party.id, host.id);
  assert.equal(result.party.name, "Host");
  assert.equal(gin(result.party), 60);
  assert.equal((await merge(result.party, files)).party, result.party);
  assert.deepEqual(host.guests, []);
});

test("reordered drinks and timestamp changes alone are duplicates", async () => {
  const a = setServings(guest(), 2, 1);
  const party = createParty("", [a]);
  const reordered = { ...a, updatedAt: "2025-01-01T00:00:00.000Z", drinks: a.drinks.toReversed() };
  assert.equal((await merge(party, [file(reordered)])).party, party);
});

test("replace, keep or copy a changed guest without mutating the original", async () => {
  const a = guest(),
    party = createParty("", [a]);
  const update = file(setServings(a, 1, 3));
  await assert.rejects(merge(party, [update]), /requires a decision/);
  assert.equal((await merge(party, [update], () => "keep")).party, party);
  const replaced = await merge(party, [update], async ({ current, incoming }) => {
    assert.deepEqual(current, a);
    assert.equal(incoming.id, a.id);
    return "replace";
  });
  assert.equal(gin(replaced.party), 90);
  const copied = await merge(party, [update, update], () => "copy");
  assert.equal(gin(copied.party), 120);
  assert.notEqual(copied.party.guests[1].id, a.id);
  assert.equal(gin(party), 30);
});

test("batch conflicts, cancellation and invalid files cannot partially change the roster", async () => {
  const host = createParty(),
    a = guest();
  const files = [file(a), file(setServings(a, 1, 2)), file(a)];
  assert.equal(gin((await merge(host, files, () => "replace")).party), 60);
  assert.deepEqual(await merge(host, files, () => "cancel"), {
    party: host,
    changes: [],
    cancelled: true,
  });
  await assert.rejects(
    merge(host, files, () => "unknown"),
    RangeError,
  );
  await assert.rejects(
    merge(host, [...files, new File(["{"], "bad.json")], assert.fail),
    SyntaxError,
  );
  assert.deepEqual(host.guests, []);
});
