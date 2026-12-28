function normalizeText(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
}

export function searchRecipes(recipes, query, category = "") {
  const candidates = category
    ? recipes.filter(recipe => recipe.category === category)
    : recipes;
  const term = normalizeText(query.trim());
  if (!term) return candidates;

  return candidates.filter(({ name, ingredients, category, taste }) =>
    [name, ingredients, category, taste].some(field => normalizeText(field).includes(term))
  );
}

export function categoryOptions(groups) {
  const options = new Map();
  for (const [label, recipes] of groups) {
    const number = Math.min(...recipes.map(recipe => recipe.number));
    options.set(String(number), label);
  }
  return options;
}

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

export function watercolorPath(recipe) {
  return `./artwork/cocktails/${recipe.image}.webp`;
}

export function recipeDetails(recipe, text) {
  const fields = [
    [text.ingredients, recipe.ingredients],
    [text.method, recipe.method],
  ];
  if (recipe.garnish) fields.push([text.garnish, recipe.garnish]);

  const notes = [text.portion];
  if (recipe.name.endsWith("*")) notes.push(text.variant);
  return { fields, notes };
}
