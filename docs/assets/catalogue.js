export function groupRecipes(recipes) {
  if (!Array.isArray(recipes)) {
    throw new TypeError("Expected an array of recipes.");
  }

  const groups = new Map();
  for (const recipe of recipes) {
    const { number, category, name, taste } = recipe;
    if (!Number.isInteger(number) || typeof taste !== "string" ||
        typeof category !== "string" || !category.trim() ||
        typeof name !== "string" || !name.trim()) {
      throw new TypeError("Invalid recipe list entry.");
    }

    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(recipe);
  }
  return groups;
}
