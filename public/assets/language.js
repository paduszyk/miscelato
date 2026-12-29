export const labels = {
  pl: {
    language: "Język",
    menu: "Karta drinków",
    guide: "Przewodnik",
    guideError: "Nie udało się wczytać przewodnika.",
    quiz: "Quiz · 10 pytań",
    backToMenu: "Wróć do karty",
    question: "Pytanie",
    previous: "Poprzednie pytanie",
    quizError: "Nie udało się wczytać quizu.",
    search: "Szukaj",
    skipFilters: "Przejdź do przepisów",
    placeholder: "Szukaj nazwy, składnika lub smaku…",
    count: "Przepisy · ",
    reset: "Wyczyść filtry",
    noResults: "Brak wyników. Zmień filtry.",
    loading: "Wczytywanie…",
    empty: "Brak przepisów w katalogu.",
    error: "Nie udało się odczytać karty.",
    retry: "Spróbuj ponownie",
    ingredients: "Składniki z ilościami",
    method: "Przygotowanie",
    garnish: "Dekoracja",
    portion:
      "1 porcja · płyny w ml, winogrona w sztukach. Cytrusy oznaczają sok, agawa to syrop, liczi i brzoskwinia to likiery. Użyj pasteryzowanego białka.",
    close: "Zamknij",
    variant: "* Wariant klasycznego koktajlu",
    author: "Autor",
    repository: "Miscelato na GitHubie",
    top: "Wróć na górę ↑",
  },
  en: {
    language: "Language",
    menu: "Cocktail menu",
    guide: "Bar guide",
    guideError: "Could not load the bar guide.",
    quiz: "Quiz · 10 questions",
    backToMenu: "Back to menu",
    question: "Question",
    previous: "Previous question",
    quizError: "Could not load the quiz.",
    search: "Search",
    skipFilters: "Skip to recipes",
    placeholder: "Search by name, ingredient or flavour…",
    count: "Recipes · ",
    reset: "Reset filters",
    noResults: "No results. Try different filters.",
    loading: "Loading…",
    empty: "No recipes in the catalogue.",
    error: "Could not load the menu.",
    retry: "Try again",
    ingredients: "Ingredients and quantities",
    method: "Method",
    garnish: "Garnish",
    portion:
      "One serving · Liquids are measured in ml. Grapes are counted individually. Use pasteurised egg white.",
    close: "Close",
    variant: "* A twist on a classic cocktail",
    author: "Author",
    repository: "Miscelato on GitHub",
    top: "Back to top ↑",
  },
};

export function selectionLabel(options, selected, language) {
  return Array.from(selected, key => options[key][language]).join(", ");
}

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
