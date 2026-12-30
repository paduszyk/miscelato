import { readShoppingFile } from "./shopping-files.js";
import { createList, setGuests } from "./shopping-state.js";

// Ignore timestamps and selection order when comparing versions of the same list.
function signature(guest) {
  const orders = guest.drinks.map(({ recipeId, servings }) => [recipeId, servings]);
  orders.sort(([a], [b]) => a - b);
  return JSON.stringify([guest.id, guest.name, orders]);
}

export async function mergeShoppingFiles(party, files, resolveConflict) {
  if (party?.format !== "miscelato-party") throw new TypeError("Expected a destination party");
  // Validate the entire batch before asking the organizer for any decisions.
  const records = await Promise.all(Array.from(files, readShoppingFile));
  const guests = new Map(party.guests.map(guest => [guest.id, guest]));
  const seen = new Set(party.guests.map(signature));
  const changes = [];
  let changed = false;

  for (const record of records) {
    for (const incoming of record.guests ?? [record]) {
      const key = signature(incoming);
      if (seen.has(key)) {
        changes.push({ id: incoming.id, action: "duplicate" });
        continue;
      }
      seen.add(key);
      const current = guests.get(incoming.id);
      let action = "add";
      let guest = incoming;
      if (current) {
        if (!resolveConflict) throw new RangeError("Guest update requires a decision");
        action = await resolveConflict(structuredClone({ current, incoming }));
        if (action === "cancel") return { party, changes: [], cancelled: true };
        if (action === "copy") {
          guest = { ...createList(incoming.name), drinks: incoming.drinks };
        } else if (action !== "keep" && action !== "replace") {
          throw new RangeError("Unknown guest conflict decision");
        }
      }
      if (action !== "keep") {
        guests.set(guest.id, guest);
        changed = true;
      }
      changes.push({ id: guest.id, action });
    }
  }
  return {
    party: changed ? setGuests(party, [...guests.values()]) : party,
    changes,
    cancelled: false,
  };
}
