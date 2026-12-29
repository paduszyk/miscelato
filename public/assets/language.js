/** @file Language labels and preference helpers for the browser interface. */

/** Interface labels and default recipe notes keyed by language code. */
export const labels = {
  pl: {
    ageTitle: "Potwierdzenie wieku",
    ageMessage:
      "Ta karta zawiera przepisy na napoje alkoholowe. Potwierdź, że masz co najmniej 18 lat, aby przejść dalej.",
    ageConfirm: "Mam co najmniej 18 lat",
    ageDecline: "Mam mniej niż 18 lat",
    ageDeclined: "Nie możesz przeglądać tej karty. Zamknij tę stronę.",
    cookieTitle: "O plikach cookie",
    cookieInfo:
      "Po potwierdzeniu wieku zapisujemy w tej przeglądarce plik cookie na 6 miesięcy. Zapisuje on tylko informację o potwierdzeniu, dzięki czemu możesz wrócić do karty bez ponownego pytania o wiek. Możesz usunąć plik cookie w ustawieniach przeglądarki. Przy następnej wizycie ponownie poprosimy o potwierdzenie wieku.",
    language: "Język",
    menu: "Karta drinków",
    guide: "Przewodnik",
    guideError: "Nie udało się wczytać przewodnika.",
    quiz: "Quiz · 12 pytań",
    backToMenu: "Wróć do karty",
    question: "Pytanie",
    previous: "Poprzednie pytanie",
    quizError: "Nie udało się wczytać quizu.",
    search: "Szukaj",
    skipFilters: "Przejdź do przepisów",
    placeholder: "Szukaj nazwy, składnika lub smaku…",
    count: "Przepisy · ",
    filters: "Filtry",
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
    top: "Wróć na górę ↑",
  },
  en: {
    ageTitle: "Age confirmation",
    ageMessage:
      "This menu contains alcoholic drink recipes. Confirm that you are at least 18 to continue.",
    ageConfirm: "I am at least 18",
    ageDecline: "I am under 18",
    ageDeclined: "You cannot view this menu. Close this page.",
    cookieTitle: "About cookies",
    cookieInfo:
      "When you confirm you’re 18 or older, we save a cookie in this browser for 6 months. It stores only your confirmation so you can return to the menu without being asked again. You can delete the cookie in your browser settings. We’ll ask you to confirm your age again on your next visit.",
    language: "Language",
    menu: "Cocktail menu",
    guide: "Bar guide",
    guideError: "Could not load the bar guide.",
    quiz: "Quiz · 12 questions",
    backToMenu: "Back to menu",
    question: "Question",
    previous: "Previous question",
    quizError: "Could not load the quiz.",
    search: "Search",
    skipFilters: "Skip to recipes",
    placeholder: "Search by name, ingredient or flavour…",
    count: "Recipes · ",
    filters: "Filters",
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
    top: "Back to top ↑",
  },
  it: {
    ageTitle: "Conferma dell’età",
    ageMessage:
      "Questa carta contiene ricette di bevande alcoliche. Conferma di avere almeno 18 anni per continuare.",
    ageConfirm: "Ho almeno 18 anni",
    ageDecline: "Ho meno di 18 anni",
    ageDeclined: "Non puoi consultare questa carta. Chiudi questa pagina.",
    cookieTitle: "Informazioni sui cookie",
    cookieInfo:
      "Quando confermi di avere almeno 18 anni, salviamo un cookie in questo browser per 6 mesi. Il cookie conserva solo la conferma, così puoi tornare alla carta senza dover ripetere il passaggio. Puoi eliminarlo dalle impostazioni del browser. Alla prossima visita ti chiederemo di confermare di nuovo la tua età.",
    language: "Lingua",
    menu: "Carta dei cocktail",
    guide: "Guida al bar",
    guideError: "Impossibile caricare la guida.",
    quiz: "Quiz · 12 domande",
    backToMenu: "Torna alla carta",
    question: "Domanda",
    previous: "Domanda precedente",
    quizError: "Impossibile caricare il quiz.",
    search: "Cerca",
    skipFilters: "Vai alle ricette",
    placeholder: "Cerca per nome, ingrediente o gusto…",
    count: "Ricette · ",
    filters: "Filtri",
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
