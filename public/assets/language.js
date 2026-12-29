/** @file Language labels and preference helpers for the browser interface. */

/** Interface labels and default recipe notes keyed by language code. */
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
    alcoholWarning:
      "Nie pij alkoholu, jeśli masz mniej niż 18 lat, jesteś w ciąży lub planujesz prowadzić pojazd.",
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
    alcoholWarning: "Do not drink alcohol if you are under 18, pregnant or planning to drive.",
    repository: "Miscelato on GitHub",
    top: "Back to top ↑",
  },
  it: {
    language: "Lingua",
    menu: "Carta dei cocktail",
    guide: "Guida al bar",
    guideError: "Impossibile caricare la guida.",
    quiz: "Quiz · 10 domande",
    backToMenu: "Torna alla carta",
    question: "Domanda",
    previous: "Domanda precedente",
    quizError: "Impossibile caricare il quiz.",
    search: "Cerca",
    skipFilters: "Vai alle ricette",
    placeholder: "Cerca per nome, ingrediente o gusto…",
    count: "Ricette · ",
    reset: "Azzera filtri",
    noResults: "Nessun risultato. Prova a cambiare i filtri.",
    loading: "Caricamento…",
    empty: "Nessuna ricetta nel catalogo.",
    error: "Impossibile caricare la carta.",
    retry: "Riprova",
    ingredients: "Ingredienti e dosi",
    method: "Preparazione",
    garnish: "Guarnizione",
    portion:
      "Una porzione · I liquidi sono in ml e l’uva si conta in acini. Usa albume pastorizzato.",
    close: "Chiudi",
    variant: "* Variante di un cocktail classico",
    alcoholWarning: "Non bere alcol se hai meno di 18 anni, sei in gravidanza o devi guidare.",
    repository: "Miscelato su GitHub",
    top: "Torna su ↑",
  },
};

/**
 * Join the labels for selected filter options in selection order.
 *
 * @param {Record<string, {pl: string, en: string, it: string}>} options - Labels keyed by filter option.
 * @param {Set<string>} selected - Active keys from the option table.
 * @param {"pl" | "en" | "it"} language - Language of the resulting labels.
 * @returns {string} Comma-separated labels, or an empty string for an empty selection.
 */
export function selectionLabel(options, selected, language) {
  return Array.from(selected, key => options[key][language]).join(", ");
}

const key = "miscelato.language";

/**
 * Read the saved language, defaulting to Polish when the preference is missing,
 * unsupported, or inaccessible.
 *
 * @param {{localStorage: Pick<Storage, "getItem">}} browser - Browser or storage adapter.
 * @returns {"pl" | "en" | "it"} Language to load.
 */
export function preferredLanguage(browser) {
  try {
    const language = browser.localStorage.getItem(key);
    return Object.hasOwn(labels, language) ? language : "pl";
  } catch {
    return "pl";
  }
}

/**
 * Save the language for the next visit when local storage is available.
 * Storage failures are ignored so the current language switch can proceed.
 *
 * @param {{localStorage: Pick<Storage, "setItem">}} browser - Browser or storage adapter.
 * @param {"pl" | "en" | "it"} language - Language to save.
 */
export function rememberLanguage(browser, language) {
  try {
    browser.localStorage.setItem(key, language);
  } catch {
    // Switching still works when the browser blocks storage.
  }
}
