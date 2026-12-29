function normalizeText(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
}

export function searchRecipes(recipes, query) {
  const term = normalizeText(query.trim());
  if (!term) return recipes;

  return recipes.filter(({ name, ingredients, category, taste }) =>
    [name, ingredients, category, taste].some(field => normalizeText(field).includes(term)),
  );
}

function matchesAny(tags, selected) {
  return !selected.size || tags.some(tag => selected.has(tag));
}

export function filterRecipes(recipes, mappings, query, bases, flavors = new Set()) {
  return searchRecipes(recipes, query).filter(recipe => {
    const tags = mappings[recipe.number];
    return matchesAny(tags.bases, bases) && matchesAny(tags.flavors, flavors);
  });
}

export function groupRecipes(recipes) {
  if (!Array.isArray(recipes)) {
    throw new TypeError("Expected an array of recipes.");
  }

  const groups = new Map();
  for (const recipe of recipes) {
    const { number, category, name, taste } = recipe;
    if (
      !Number.isInteger(number) ||
      typeof taste !== "string" ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof name !== "string" ||
      !name.trim()
    ) {
      throw new TypeError("Invalid recipe list entry.");
    }

    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(recipe);
  }
  return groups;
}

export function watercolorPath(recipe) {
  if (recipe.artwork === "coffee") {
    return `./artwork/coffee/${recipe.image}.png`;
  }
  return `./artwork/cocktails/${recipe.image}.webp`;
}

export function recipeDetails(recipe, text) {
  const fields = [
    [text.ingredients, recipe.ingredients],
    [text.method, recipe.method],
  ];
  if (recipe.garnish) fields.push([text.garnish, recipe.garnish]);

  const notes = [recipe.portion ?? text.portion];
  if (recipe.name.endsWith("*")) notes.push(text.variant);
  return { fields, notes };
}
