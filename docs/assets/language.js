export const labels = {
  pl: {
    language: "Język",
    menu: "Karta drinków",
    loading: "Wczytywanie…",
    empty: "Brak przepisów w katalogu.",
    error: "Nie udało się odczytać karty.",
    retry: "Spróbuj ponownie",
    variant: "* Wariant klasycznego koktajlu",
    top: "Wróć na górę ↑",
  },
  en: {
    language: "Language",
    menu: "Cocktail menu",
    loading: "Loading…",
    empty: "No recipes in the catalogue.",
    error: "Could not load the menu.",
    retry: "Try again",
    variant: "* A twist on a classic cocktail",
    top: "Back to top ↑",
  },
};

const key = "miscelato.language";

export function preferredLanguage(browser) {
  try {
    return browser.localStorage.getItem(key) === "en" ? "en" : "pl";
  } catch {
    return "pl";
  }
}

export function rememberLanguage(browser, language) {
  try {
    browser.localStorage.setItem(key, language);
  } catch {
    // Switching still works when the browser blocks storage.
  }
}
