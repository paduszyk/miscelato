/** Browser-local recipe IDs survive language changes and catalogue reordering. */
const key = "miscelato.favorites";

export function readFavorites(browser) {
  try {
    const ids = JSON.parse(browser.localStorage.getItem(key));
    if (Array.isArray(ids)) return new Set(ids.filter(Number.isSafeInteger));
  } catch {
    // Invalid data or unavailable storage.
  }
  return new Set();
}

export function saveFavorites(browser, ids) {
  try {
    browser.localStorage.setItem(key, JSON.stringify([...ids]));
    return true;
  } catch {
    return false;
  }
}

/** Avoid an immediate repeat when there are alternatives. */
export function pickRecipe(matches, previous, random = Math.random) {
  const pool = matches.length > 1 ? matches.filter(recipe => recipe.number !== previous) : matches;
  return pool[Math.floor(random() * pool.length)];
}
