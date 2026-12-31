/** @file Search, filter, group, and format recipe catalogue data. */

/**
 * A recipe in the active catalogue language.
 *
 * @typedef {object} Recipe
 * @property {number} number - Stable integer identifier shared across languages.
 * @property {string} name - Supplied name. A trailing asterisk marks a variation.
 * @property {string} category - Localized category name.
 * @property {string} ingredients - Supplied ingredient and quantity text.
 * @property {string} method - Preparation instructions.
 * @property {string} taste - Flavor description, which may be empty.
 * @property {string} garnish - Garnish description, which may be empty.
 * @property {string} image - Artwork filename stem.
 * @property {"coffee" | "tropical"} [artwork] - Selects the illustration directory.
 * @property {string} [portion] - Recipe-specific serving guidance.
 */

/** Fill missing descriptions from localized filter labels before search and display. */
export function withFlavorDescriptions(recipes, filters, language) {
  return recipes.map(recipe => {
    if (recipe.taste.trim()) return recipe;
    const taste = filters.recipes[recipe.number].flavors
      .map(key => filters.flavors[key][language].toLowerCase())
      .join(", ");
    return { ...recipe, taste };
  });
}

export function normalizeText(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
}

/**
 * Find recipes by a substring of the name, ingredients, category, or taste.
 * Matching ignores case, Polish diacritics, and whitespace around the query.
 *
 * @param {Recipe[]} recipes - Catalogue in the active language.
 * @param {string} query - Search text.
 * @returns {Recipe[]} Matches in catalogue order. A blank query returns the input array.
 */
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

/**
 * Apply text search and require a match in each active filter group.
 * An empty group accepts every recipe. Any selected tag can satisfy an active group.
 *
 * @param {Recipe[]} recipes - Catalogue in the active language.
 * @param {Record<number, {bases: string[], flavors: string[]}>} mappings - Tags for each recipe number.
 * @param {string} query - Search text.
 * @param {Set<string>} bases - Selected alcohol base keys.
 * @param {Set<string>} [flavors] - Selected flavor keys, empty by default.
 * @param {Set<string>} [categories] - Selected category names in the active language.
 * @returns {Recipe[]} Matches in catalogue order.
 */
export function filterRecipes(
  recipes,
  mappings,
  query,
  bases,
  flavors = new Set(),
  categories = new Set(),
) {
  return searchRecipes(recipes, query).filter(recipe => {
    if (categories.size && !categories.has(recipe.category)) return false;
    const tags = mappings[recipe.number];
    return matchesAny(tags.bases, bases) && matchesAny(tags.flavors, flavors);
  });
}

/**
 * Group the catalogue by localized category, preserving first-seen category order
 * and recipe order within each category.
 *
 * @param {Recipe[]} recipes - Catalogue in the active language.
 * @returns {Map<string, Recipe[]>} Recipes keyed by category.
 * @throws {TypeError} If the input is not an array or an entry lacks an integer number,
 * a nonblank category and name, or a string taste.
 */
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

/**
 * Resolve a recipe illustration relative to the catalogue page.
 *
 * @param {Recipe} recipe - Recipe with an artwork filename stem.
 * @returns {string} Path to the recipe illustration.
 */
export function watercolorPath(recipe) {
  if (recipe.image === "cola") return "./artwork/cola.png";
  if (recipe.artwork === "coffee" || recipe.artwork === "tropical") {
    return `./artwork/${recipe.artwork}/${recipe.image}.png`;
  }
  return `./artwork/cocktails/${recipe.image}.webp`;
}

/**
 * Format a recipe name for display, without the trailing variation marker.
 *
 * @param {Recipe} recipe - Recipe to display.
 * @returns {string} Name without its trailing asterisk.
 */
export function recipeName(recipe) {
  return recipe.name.replace(/\*$/, "");
}

/**
 * Build the labeled rows and serving notes for an expanded recipe.
 * A supplied garnish adds a row, and a recipe-specific portion takes precedence
 * over the language default. An asterisk in the final position adds the variation note.
 *
 * @param {Recipe} recipe - Recipe to display.
 * @param {{ingredients: string, method: string, garnish: string, portion: string, variant: string}} text
 * Localized labels and default notes.
 * @returns {{fields: [string, string][], notes: string[]}} Label-value pairs and notes in display order.
 */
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

/** Reserve the numeric seal for explicitly verified alcohol-free recipes. */
export function alcoholSeal(mapping, label) {
  if (mapping?.bases?.length !== 1 || mapping.bases[0] !== "alcoholFree") return null;
  return mapping.zeroAlcohol === true
    ? { src: "./assets/zero-seal.svg", alt: "0.0%" }
    : { src: "./assets/alcohol-free.svg", alt: label };
}
