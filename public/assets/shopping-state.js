import { calculateShoppingList } from "./shopping-list.js";

function createRecord(format, name) {
  if (typeof name !== "string") throw new TypeError("Expected a name");
  const now = new Date().toISOString();
  return {
    format,
    version: 1,
    id: crypto.randomUUID(),
    name: name.trim(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createList(name = "") {
  return { ...createRecord("miscelato-shopping-list", name), drinks: [] };
}

export const maxServings = 99;

export function setServings(list, recipeId, servings) {
  if (servings > maxServings) throw new RangeError("Too many servings");
  const index = list.drinks.findIndex(drink => drink.recipeId === recipeId);
  const drinks = list.drinks.slice();
  if (servings === 0) {
    if (index === -1) return list;
    drinks.splice(index, 1);
  } else if (index === -1) {
    drinks.push({ recipeId, servings });
  } else {
    if (drinks[index].servings === servings) return list;
    drinks[index] = { recipeId, servings };
  }
  calculateShoppingList(drinks);
  return { ...list, drinks, updatedAt: new Date().toISOString() };
}

export function createParty(name = "", guests = []) {
  return setGuests(createRecord("miscelato-party", name), guests);
}

// Accept complete lists from the model. File validation belongs at the import boundary.
export function setGuests(party, guests) {
  if (!Array.isArray(guests)) throw new TypeError("Expected a guest array");
  const ids = new Set();
  for (const guest of guests) {
    if (
      guest?.format !== "miscelato-shopping-list" ||
      guest.version !== 1 ||
      typeof guest.id !== "string" ||
      !guest.id.trim() ||
      !Array.isArray(guest.drinks)
    )
      throw new TypeError("Expected a guest list");
    if (ids.has(guest.id)) throw new RangeError("Duplicate guest ID");
    ids.add(guest.id);
  }
  const next = { ...party, guests: structuredClone(guests), updatedAt: new Date().toISOString() };
  partyInventory(next);
  return next;
}

export function partyInventory(party) {
  return calculateShoppingList(party.guests.flatMap(guest => guest.drinks));
}
