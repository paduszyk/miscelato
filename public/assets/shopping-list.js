import ingredients from "../data/ingredients.json" with { type: "json" };
import recipes from "../data/recipe-ingredients.json" with { type: "json" };

// Keep halves and thirds exact even when several guests order the same drink.
function addAmount(total, amount, servings) {
  const [n, d = 1n] = String(amount).split("/").map(BigInt);
  const [a, b = 1n] = String(total).split("/").map(BigInt);
  const numerator = a * d + n * BigInt(servings) * b;
  const denominator = b * d;
  let x = numerator;
  let y = denominator;
  while (y) [x, y] = [y, x % y];
  if (numerator > BigInt(Number.MAX_SAFE_INTEGER) * denominator)
    throw new RangeError("Shopping total too large");
  return x === denominator ? Number(numerator / x) : `${numerator / x}/${denominator / x}`;
}

export function calculateShoppingList(drinks) {
  if (!Array.isArray(drinks)) throw new TypeError("Expected a drink selection array");
  const totals = new Map();
  for (const { recipeId, servings } of drinks) {
    if (!Number.isSafeInteger(recipeId) || !Object.hasOwn(recipes, recipeId))
      throw new RangeError("Unknown recipe");
    if (!Number.isSafeInteger(servings) || servings < 1)
      throw new RangeError("Expected positive whole servings");
    for (const [id, value] of Object.entries(recipes[recipeId])) {
      const ingredient = ingredients[id];
      // A top-up remains a separate requirement even when the same item has a measured total.
      const unit = value === null ? null : (value?.unit ?? ingredient.unit);
      const key = JSON.stringify([id, unit]);
      if (!totals.has(key)) {
        const row = { id, unit, amount: null };
        if (ingredient.choices) row.choices = [...ingredient.choices];
        totals.set(key, row);
      }
      const row = totals.get(key);
      if (value !== null) row.amount = addAmount(row.amount ?? 0, value.amount ?? value, servings);
    }
  }
  return [...totals.values()];
}
