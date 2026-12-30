import { calculateShoppingList } from "./shopping-list.js";
import { maxServings, partyInventory } from "./shopping-state.js";

const listFormat = "miscelato-shopping-list";
const partyFormat = "miscelato-party";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function timestamp(text) {
  return (
    typeof text === "string" &&
    Number.isFinite(Date.parse(text)) &&
    new Date(text).toISOString() === text
  );
}

function checkRecord(record, format) {
  if (record?.format !== format || record.version !== 1)
    throw new TypeError("Unsupported shopping format or version");
  if (typeof record.id !== "string" || !uuid.test(record.id) || typeof record.name !== "string")
    throw new TypeError("Invalid shopping ID or name");
  if (!timestamp(record.createdAt) || !timestamp(record.updatedAt))
    throw new TypeError("Invalid shopping timestamp");
  // Reject extra fields so a file cannot silently lose data on its next edit.
  if (Object.keys(record).length !== 7) throw new TypeError("Unexpected shopping fields");
}

function checkList(list) {
  checkRecord(list, listFormat);
  if (!Array.isArray(list.drinks)) throw new TypeError("Expected drinks");
  const recipes = new Set();
  for (const drink of list.drinks) {
    if (!drink || Object.keys(drink).length !== 2) throw new TypeError("Invalid drink");
    if (recipes.has(drink.recipeId)) throw new RangeError("Duplicate recipe in list");
    recipes.add(drink.recipeId);
  }
  calculateShoppingList(list.drinks);
}

function validate(record) {
  if (record?.format === partyFormat) {
    checkRecord(record, partyFormat);
    if (!Array.isArray(record.guests)) throw new TypeError("Expected guests");
    const ids = new Set();
    for (const guest of record.guests) {
      checkList(guest);
      if (ids.has(guest.id)) throw new RangeError("Duplicate guest ID");
      ids.add(guest.id);
    }
    partyInventory(record);
  } else checkList(record);
  return record;
}

export function parseShoppingJSON(text) {
  if (typeof text !== "string") throw new TypeError("Expected JSON text");
  return validate(JSON.parse(text));
}

export function serializeShoppingJSON(record) {
  return JSON.stringify(validate(record), null, 2) + "\n";
}

export function createShoppingFile(record) {
  const text = serializeShoppingJSON(record);
  return new File([text], `${record.format}-${record.id}.json`, { type: "application/json" });
}

export async function readShoppingFile(file) {
  // Keep older browser records readable while enforcing the limit on new imports.
  const record = parseShoppingJSON(await file.text());
  for (const list of record.guests ?? [record]) {
    if (list.drinks.some(drink => drink.servings > maxServings))
      throw new RangeError("Too many servings");
  }
  return record;
}
