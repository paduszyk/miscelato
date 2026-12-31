/** @file Browser entry point for catalogue, language, guide, and quiz interaction. */

import { topicLink } from "./help.js";
import { bartenderButton } from "./bartender.js";
import {
  filterRecipes,
  groupRecipes,
  alcoholSeal,
  recipeDetails,
  recipeName,
  watercolorPath,
  withFlavorDescriptions,
} from "./catalogue.js";
import { labels, preferredLanguage, rememberLanguage, selectionLabel } from "./language.js";
import { pickRecipe, readFavorites, saveFavorites } from "./discovery.js";
import { configureBasket } from "./basket.js";
import { drawQuestions, quizStep, resultWait, roundLength } from "./quiz.js";

const navigation = document.querySelector("nav");
const languages = navigation.querySelector('[role="group"]');
const ageGate = document.querySelector("#age-gate");
const ageGateLanguages = ageGate.querySelector('[role="group"]');
const ageGateConfirm = ageGate.querySelector("#age-gate-confirm");
const ageGateDecline = ageGate.querySelector("#age-gate-decline");
const ageGateFeedback = ageGate.querySelector("#age-gate-feedback");
const ageGateRemember = ageGate.querySelector("#age-gate-remember");
const ageCookie = "miscelato.ageConfirmed";

const menu = document.querySelector("main");
const guide = document.querySelector("#guide");
const guideToggle = document.querySelector("#guide-toggle");
const topics = guide.querySelector("#topics");
const topic = guide.querySelector("h2");
const guideBack = guide.querySelector(":scope > button");
let topicIndex = 0;
let guideRequest;
let menuScroll = 0;

const search = document.querySelector("search");
const searchBar = navigation.querySelector("#search-bar");
const query = searchBar.querySelector("input");
const skipFilters = searchBar.querySelector("#skip-filters");
const bases = search.querySelector("#bases");
const categories = search.querySelector("#categories");
const flavors = search.querySelector("#flavors");
const count = search.querySelector("output");
const reset = search.querySelector("#reset-filters");
const surprise = search.querySelector("#surprise");
const free = search.querySelector("#alcohol-free");
const saved = search.querySelector("#favorites");
const favorites = readFavorites(window);
const floatTop = menu.querySelector("#float-top");
let favoritesOnly = false;
let lastPick;
const status = menu.querySelector('[role="status"]');

const catalogue = document.querySelector("#catalogue");
const quizDialog = document.querySelector("#quiz");
const quizToggle = navigation.querySelector("#quiz-toggle");
const panel = document.querySelector("#quiz-panel");
const answers = [];
let questionOrder;
let quizRecipeOpen = false;
let quizFinishedAt;
let quizResultTimer;

/** Create an HTML element containing plain text. */
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

/** Configure quiz controls and load quiz data on first open. */
function configureQuiz(recipes, language, signal) {
  const text = labels[language];
  let quiz;
  quizToggle.setAttribute("aria-label", text.quiz);
  searchBar.hidden = quizToggle.hidden = menu.hidden;
  quizDialog.hidden = false;
  const title = quizDialog.querySelector("h2");
  title.textContent = text.quiz;
  quizDialog.querySelector("form button").setAttribute("aria-label", text.close);

  function restart() {
    quizRecipeOpen = false;
    quizFinishedAt = undefined;
    answers.length = 0;
    questionOrder = drawQuestions(quiz.questions);
    render();
  }

  /** Render the current question or result and optionally move focus to it. */
  function render(focus = true) {
    title.textContent = quiz.quizTitle;
    quizDialog.scrollTop = 0;
    clearTimeout(quizResultTimer);
    const wait = answers.length === roundLength ? resultWait(quizFinishedAt) : 0;
    if (wait) {
      const loading = element("p", text.loading);
      loading.className = "quiz-loading";
      loading.setAttribute("role", "status");
      loading.tabIndex = -1;
      panel.replaceChildren(loading);
      if (focus) loading.focus();
      quizResultTimer = setTimeout(() => {
        if (!signal.aborted) render(quizDialog.open && panel.contains(document.activeElement));
      }, wait);
      return;
    }
    const step = quizStep(quiz, answers, recipes, questionOrder);
    const heading = element("h3", step.recipe ? recipeName(step.recipe) : step.prompt);
    heading.tabIndex = -1;
    panel.replaceChildren();
    const actions = document.createElement("div");
    actions.className = "quiz-actions";
    const reset = element("button", step.recipe ? quiz.retry : text.resetQuiz);
    reset.className = "quiz-restart";
    reset.onclick = restart;
    if (step.recipe) {
      const image = watercolor(watercolorPath(step.recipe), step.recipe.seal);
      const description = element("p", step.description);
      const show = document.createElement("button");
      show.className = "show-recipe";
      const body = recipeBody(step.recipe, text);
      body.id = "quiz-recipe";
      show.setAttribute("aria-controls", body.id);
      /** Show either the result illustration or its full recipe details. */
      function setOpen(open) {
        quizRecipeOpen = open;
        image.hidden = open;
        description.hidden = open;
        body.hidden = !open;
        show.setAttribute("aria-expanded", String(open));
        show.textContent = open ? text.close : quiz.show;
      }
      setOpen(quizRecipeOpen);
      /** Toggle the result recipe and bring its heading into view. */
      show.onclick = () => {
        setOpen(!quizRecipeOpen);
        quizDialog.scrollTop = 0;
      };
      panel.append(heading, image, description, show, body);
    } else {
      const progress = element("small", `${text.question} ${step.number} / ${roundLength}`);
      const bar = document.createElement("progress");
      bar.max = roundLength;
      bar.value = step.number;
      // The focused heading already announces the same count.
      bar.setAttribute("aria-hidden", "true");
      progress.append(bar);
      heading.prepend(progress);
      const choices = document.createElement("div");
      choices.className = "choices";
      step.choices.forEach(({ index, text }) => {
        const button = element("button", text);
        /** Record the selected answer and advance to the next step. */
        button.onclick = () => {
          answers.push(index);
          if (answers.length === roundLength) quizFinishedAt = Date.now();
          render();
        };
        choices.append(button);
      });
      panel.append(heading, choices);
      if (answers.length) {
        const previous = element("button", text.previous);
        /** Remove the most recent answer and return to the previous question. */
        previous.onclick = () => {
          answers.pop();
          render();
        };
        actions.append(previous);
      }
    }
    actions.append(reset);
    panel.append(actions);
    if (focus) heading.focus({ preventScroll: true });
  }

  /** Fetch the localized quiz and show its loading or error state. */
  async function load() {
    panel.replaceChildren(element("p", text.loading));
    try {
      quiz = await loadData(`./data/quiz.${language}.json`, signal);
    } catch {
      if (signal.aborted) return;
      const retry = element("button", text.retry);
      retry.onclick = load;
      panel.replaceChildren(element("p", text.quizError), retry);
      return;
    }
    if (signal.aborted) return;
    questionOrder ??= drawQuestions(quiz.questions);
    render(quizDialog.open);
  }

  panel.replaceChildren();
  quizToggle.onclick = () => {
    quizDialog.showModal();
    if (!panel.childElementCount) load();
    else panel.querySelector("h3, [role=status], button")?.focus();
  };
}

quizDialog.onclose = () => quizToggle.focus({ preventScroll: true });
quizDialog.oncancel = event => {
  const show = panel.querySelector(".show-recipe[aria-expanded=true]");
  if (show) {
    event.preventDefault();
    show.click();
    show.focus();
  }
};

function updateFavorite(button, text) {
  const active = favorites.has(Number(button.value));
  button.classList.toggle("saved", active);
  const action = active ? text.removeFavorite : text.saveFavorite;
  button.title = action + " · " + button.dataset.name;
  button.setAttribute("aria-label", button.title);
}

/** Build a recipe disclosure with its summary and localized details. */
function renderRecipe(recipe, text) {
  const { number, taste } = recipe;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.id = `summary-${number}`;
  const heading = document.createElement("h3");
  if (recipe.image) heading.append(watercolor(watercolorPath(recipe), recipe.seal));
  const title = element("span", recipeName(recipe));
  if (taste) title.append(element("i", taste));
  heading.append(title);
  summary.append(heading);

  const body = recipeBody(recipe, text);
  /** Close the recipe disclosure and return focus to its summary. */
  function collapse() {
    details.open = false;
    summary.focus();
  }
  /** Close an expanded recipe when Escape is pressed inside it. */
  details.addEventListener("keydown", event => {
    if (event.key === "Escape" && details.open) collapse();
  });
  details.append(summary, body);
  return details;
}

/** Build the labeled recipe fields and serving notes. */
function recipeBody(recipe, text) {
  const body = document.createElement("div");
  const { fields, notes } = recipeDetails(recipe, text);
  const list = document.createElement("dl");
  for (const [label, value] of fields) {
    list.append(element("dt", label), element("dd", value));
  }
  body.append(bartenderButton(recipe, text, requestedLanguage), list);
  for (const note of notes) {
    const paragraph = element("p", note);
    if (note === text.variant) paragraph.className = "variant";
    body.append(paragraph);
  }
  body.append(topicLink("recipes", requestedLanguage));
  return body;
}

/** Build one category section with its recipe disclosures. */
function renderCategory(category, recipes, text) {
  const section = document.createElement("section");
  const list = document.createElement("ul");
  for (const recipe of recipes) {
    const item = document.createElement("li");
    item.id = `recipe-${recipe.number}`;
    const details = renderRecipe(recipe, text);
    details.open = expanded.has(item.id);
    item.append(details);
    list.append(item);
  }
  section.append(element("h2", category), list);
  return section;
}

/** Update the document title and guide button for the active view and language. */
function updateViewLabels(text) {
  const title = guide.hidden ? text.menu : text.guide;
  document.title = `Miscelato — ${title}`;
  guideToggle.textContent = guide.hidden ? text.guide : text.backToMenu;
  guideToggle.setAttribute("aria-expanded", String(!guide.hidden));
}

/** Create a decorative watercolor image frame. */
function watercolor(path, marker) {
  const frame = document.createElement("span");
  frame.className = "watercolor";
  const image = document.createElement("img");
  image.alt = "";
  image.src = path;
  frame.append(image);
  if (marker) {
    const seal = document.createElement("img");
    seal.className = "zero-seal";
    seal.src = marker.src;
    seal.alt = marker.alt;
    seal.title = marker.alt;
    frame.append(seal);
  }
  return frame;
}

/** Load and render the localized guide, aborting any earlier request. */
async function loadGuide(language) {
  guideRequest?.abort();
  guideRequest = new AbortController();
  const { signal } = guideRequest;
  const text = labels[language];
  const message = guide.querySelector('[role="status"]');
  const section = guide.querySelector("section");
  const list = guide.querySelector("dl");
  guideBack.textContent = text.backToMenu;
  topics.setAttribute("aria-label", text.guide);
  topics.replaceChildren();
  section.hidden = true;
  message.textContent = text.loading;
  try {
    const data = await loadData(`./data/guides.${language}.json`, signal);
    if (signal.aborted) return;
    const sections = Object.entries(data);
    /** Render the selected guide section and update its pressed state. */
    function select(index) {
      topicIndex = index;
      const [title, { entries, image }] = sections[index];
      topic.textContent = title;
      section.replaceChildren(topic, list);
      if (image) topic.after(watercolor(`./artwork/guides/${image}.webp`));
      list.replaceChildren();
      for (const [name, entry] of Object.entries(entries)) {
        const row = document.createElement("div");
        const term = element("dt", name);
        if (entry.image) term.prepend(watercolor(`./artwork/guides/${entry.image}.webp`));
        row.append(term, element("dd", entry.text));
        list.append(row);
      }
      /** Mark the selected section button as pressed. */
      Array.from(topics.children).forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === index));
      });
    }
    sections.forEach(([title], index) => {
      const button = element("button", title);
      /** Select this guide section and move focus to its heading. */
      button.onclick = () => {
        select(index);
        topic.focus();
      };
      topics.append(button);
    });
    select(topicIndex);
    message.textContent = "";
    section.hidden = false;
  } catch {
    if (signal.aborted) return;
    const retry = element("button", text.retry);
    /** Retry loading this guide language. */
    retry.onclick = () => loadGuide(language);
    message.replaceChildren(text.guideError + " ", retry);
  }
}

/** Switch between the catalogue and guide while preserving catalogue scroll. */
function toggleGuide() {
  const language = document.documentElement.lang;
  const opening = guide.hidden;
  if (opening) menuScroll = window.scrollY;
  guide.hidden = !opening;
  menu.hidden = opening;
  searchBar.hidden = quizToggle.hidden = opening || quizDialog.hidden;
  updateViewLabels(labels[language]);
  if (opening) loadGuide(requestedLanguage);
  else guideRequest?.abort();
  guideToggle.focus({ preventScroll: true });
  window.scrollTo(0, opening ? 0 : menuScroll);
}

guideToggle.onclick = guideBack.onclick = toggleGuide;
for (const link of document.querySelectorAll("#brand a, .footer-brand")) {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!guide.hidden) toggleGuide();
  });
}
/** Return from the guide to the catalogue when Escape is pressed. */
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !guide.hidden && !document.querySelector("dialog[open]"))
    toggleGuide();
});

/** Update visible interface labels and language metadata. */
function setLanguage(language) {
  const text = labels[language];
  document.documentElement.lang = language;
  updateViewLabels(text);
  languages.setAttribute("aria-label", text.language);
  for (const button of languages.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.lang === language));
  }
  query.setAttribute("aria-label", text.search);
  query.placeholder = text.placeholder;
  document.querySelector("#filters-heading").textContent = text.filters;
  skipFilters.textContent = text.skipFilters;
  reset.textContent = text.reset;
  floatTop.setAttribute("aria-label", text.top);
  floatTop.title = text.top;
  surprise.querySelector("span").textContent = text.surprise;
  saved.title = text.favorites;
  document.querySelector("#catalogue-notes a").textContent = text.top;
  document.querySelector("#suggest span").textContent = text.suggest;
  document.querySelector("#bug-report span").textContent = text.reportBug;
  document.querySelector("#feature-request span").textContent = text.requestFeature;
  document.querySelector("#age-gate-title").textContent = text.ageTitle;
  document.querySelector("#age-gate-message").textContent = text.ageMessage;
  for (const link of document.querySelectorAll("[data-help]"))
    topicLink(link.dataset.help, language, link);
  const help = navigation.querySelector("#nav-help");
  help.href = `./manual.html?lang=${language}`;
  const footerHelp = document.querySelector(".footer-help a");
  footerHelp.href = help.href;
  footerHelp.textContent = text.helpCenter;
  document.querySelector(".footer-help span").textContent = text.footerHelp;
  help.title = `${text.help} — ${text.helpCenter}`;
  help.setAttribute("aria-label", help.title);
  help.querySelector("span").textContent = text.help;
  for (const link of document.querySelectorAll(".manual-link")) {
    link.href = `./manual.html?lang=${language}#shopping-list`;
    link.querySelector("span").textContent = text.manual;
  }
  for (const notice of document.querySelectorAll(".cookie-info")) {
    notice.replaceChildren(
      element("summary", text.cookieTitle),
      element("p", text.cookieInfo),
      element("p", text.storageInfo),
      element("p", text.clearDataInfo),
    );
    notice.hidden = false;
  }
  ageGate.querySelector(".age-gate-remember span").textContent = text.ageRemember;
  ageGateConfirm.textContent = text.ageConfirm;
  ageGateDecline.textContent = text.ageDecline;
  ageGateLanguages.setAttribute("aria-label", text.language);
  for (const button of ageGateLanguages.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.lang === language));
  }
  const warning = document.querySelector(".alcohol-warning");
  warning.setAttribute("aria-label", text.alcoholWarning);
  const [age, pregnancy, driving] = warning.querySelectorAll("span");
  age.textContent = text.adultsOnly;
  pregnancy.textContent = text.pregnancyWarning;
  driving.textContent = text.drivingWarning;
}

/** Return the selected checkbox values in a filter group. */
function selectedKeys(group) {
  return new Set(Array.from(group.querySelectorAll(":checked"), input => input.value));
}

/** Rebuild one filter group and preserve its current selections. */
function renderOptions(group, filters, language) {
  const selected = selectedKeys(group);
  const title = filters.labels[group.id][language];
  const summary = group.parentElement.querySelector("summary");
  const selection = document.createElement("span");
  summary.replaceChildren(title, selection);
  group.setAttribute("aria-label", title);
  group.replaceChildren();
  for (const [key, names] of Object.entries(filters[group.id])) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = key;
    input.checked = selected.has(key);
    input.setAttribute("aria-controls", "catalogue");
    label.append(input, names[language]);
    group.append(label);
  }
  return selection;
}

/** Connect search and filter controls to catalogue results. */
function configureFilters(recipes, filters, language) {
  const text = labels[language];
  const baseLabel = renderOptions(bases, filters, language);
  const flavorLabel = renderOptions(flavors, filters, language);
  const categoryLabel = renderOptions(categories, filters, language);
  const alcoholFree = bases.querySelector('[value="alcoholFree"]');
  free.querySelector("span").textContent = filters.bases.alcoholFree[language];
  // Follow the serving controls in both tab order and visual order.
  for (const recipe of recipes) {
    const favorite = element("button", "");
    favorite.type = "button";
    favorite.className = "action favorite";
    favorite.value = recipe.number;
    favorite.dataset.name = recipeName(recipe);
    favorite.append(saved.querySelector("svg").cloneNode(true));
    updateFavorite(favorite, text);
    document.getElementById("recipe-" + recipe.number).append(favorite);
  }
  let matches;

  /** Recompute the matches and refresh the filter labels and controls. */
  function refresh() {
    const activeBases = selectedKeys(bases);
    const activeFlavors = selectedKeys(flavors);
    const activeCategories = selectedKeys(categories);
    categoryLabel.textContent = selectionLabel(filters.categories, activeCategories, language);
    baseLabel.textContent = selectionLabel(filters.bases, activeBases, language);
    flavorLabel.textContent = selectionLabel(filters.flavors, activeFlavors, language);
    free.setAttribute("aria-pressed", String(alcoholFree.checked && activeBases.size === 1));
    saved.setAttribute("aria-pressed", String(favoritesOnly));
    saved.setAttribute("aria-label", text.favorites + " · " + favorites.size);
    saved.querySelector("span").textContent = favorites.size;
    matches = filterRecipes(
      favoritesOnly ? recipes.filter(recipe => favorites.has(recipe.number)) : recipes,
      filters.recipes,
      query.value,
      activeBases,
      activeFlavors,
      new Set(Array.from(activeCategories, key => filters.categories[key][language])),
    );
    reset.disabled =
      !favoritesOnly &&
      !query.value &&
      !activeBases.size &&
      !activeFlavors.size &&
      !activeCategories.size;
    updateResults(matches, text);
    surprise.disabled = !matches.length;
    if (favoritesOnly && !favorites.size) count.value = text.emptyFavorites;
    updateFloatingLink();
  }

  surprise.onclick = () => {
    const recipe = pickRecipe(matches, lastPick);
    if (!recipe) return;
    lastPick = recipe.number;
    const summary = document.getElementById("summary-" + lastPick);
    summary.parentElement.open = true;
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: "start" });
  };
  free.onclick = () => {
    const enable = free.getAttribute("aria-pressed") !== "true";
    for (const input of bases.querySelectorAll("input"))
      input.checked = enable && input === alcoholFree;
    refresh();
  };
  saved.onclick = () => {
    favoritesOnly = !favoritesOnly;
    refresh();
  };
  catalogue.onclick = event => {
    const button = event.target.closest(".favorite");
    if (!button) return;
    const number = Number(button.value);
    if (!favorites.delete(number)) favorites.add(number);
    updateFavorite(button, text);
    refresh();
    if (favoritesOnly) saved.focus();
    if (!saveFavorites(window, favorites)) status.textContent = text.temporary;
  };
  query.oninput = () => {
    refresh();
    if (stackedNav.matches) window.scrollTo(0, 0);
  };
  bases.onchange = refresh;
  flavors.onchange = refresh;
  categories.onchange = refresh;
  /** Clear all filters and return focus to search. */
  reset.onclick = () => {
    favoritesOnly = false;
    query.value = "";
    for (const input of search.querySelectorAll(":checked")) input.checked = false;
    refresh();
    query.focus();
  };
  refresh();
}

/** Show matching recipes and update result count, skip link, and status. */
function updateResults(matches, text) {
  const ids = new Set(matches.map(recipe => `recipe-${recipe.number}`));
  for (const item of catalogue.querySelectorAll("li")) {
    item.hidden = !ids.has(item.id);
  }
  for (const section of catalogue.children) {
    section.hidden = !section.querySelector("li:not([hidden])");
  }
  count.value = matches.length ? text.count + matches.length : text.noResults;
  const first = catalogue.querySelector("li:not([hidden]) summary");
  skipFilters.hidden = !first;
  if (first) skipFilters.href = `#${first.id}`;
  status.textContent = "";
}

/** Find the first visible recipe, preferring an expanded recipe. */
function visibleRecipe() {
  let first;
  for (const item of catalogue.querySelectorAll("li")) {
    const { top, bottom } = item.getBoundingClientRect();
    if (bottom <= 0 || top >= window.innerHeight) continue;
    const row = { id: item.id, top };
    if (expanded.has(item.id)) return row;
    first ??= row;
  }
  return first;
}

const expanded = new Set();
let request;
let requestedLanguage;
let position;

/** Save open recipe IDs and the visible recipe position before a rerender. */
function rememberCataloguePosition() {
  if (!catalogue.childElementCount) return;
  expanded.clear();
  for (const details of catalogue.querySelectorAll("details[open]")) {
    expanded.add(details.parentElement.id);
  }
  position = visibleRecipe();
}

/** Restore the saved recipe position after the catalogue is rendered. */
function restoreCataloguePosition() {
  if (!position || menu.hidden) return;
  const item = document.getElementById(position.id);
  if (item && !item.hidden) window.scrollBy(0, item.getBoundingClientRect().top - position.top);
}

/** Replace catalogue content with a localized status message. */
function showCatalogueStatus(language, message) {
  rememberCataloguePosition();
  catalogue.replaceChildren();
  search.hidden = true;
  quizDialog.hidden = true;
  searchBar.hidden = quizToggle.hidden = true;
  setLanguage(language);
  status.textContent = message;
}

/** Fetch and parse JSON data, rejecting unsuccessful HTTP responses. */
async function loadData(path, signal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

/** Load catalogue data and render recipes, filters, and quiz controls. */
async function loadCatalogue(language) {
  request?.abort();
  request = new AbortController();
  requestedLanguage = language;
  const { signal } = request;
  const text = labels[language];
  catalogue.setAttribute("aria-busy", "true");
  if (!catalogue.childElementCount) showCatalogueStatus(language, text.loading);
  try {
    const [originals, filters, coffee, cola, tropical, mocktails] = await Promise.all([
      loadData(`./data/recipes.${language}.json`, signal),
      loadData("./data/filters.json", signal),
      loadData("./data/coffee.json", signal),
      loadData("./data/cola.json", signal),
      loadData("./data/tropical.json", signal),
      loadData("./data/mocktails.json", signal),
    ]);
    const recipes = originals.length
      ? withFlavorDescriptions(
          originals.concat(
            coffee[language],
            cola[language],
            tropical[language],
            mocktails[language],
          ),
          filters,
          language,
        )
      : originals;
    for (const recipe of recipes) {
      recipe.seal = alcoholSeal(
        filters.recipes[recipe.number],
        filters.bases.alcoholFree[language],
      );
    }
    const groups = groupRecipes(recipes);
    if (signal.aborted) return;
    if (!groups.size) {
      showCatalogueStatus(language, text.empty);
      return;
    }

    rememberCataloguePosition();
    const sections = document.createDocumentFragment();
    filters.categories = {};
    for (const [category, entries] of groups) {
      // The lowest recipe number identifies the group across translations and sort orders.
      const key = Math.min(...entries.map(recipe => recipe.number));
      filters.categories[key] = { [language]: category };
      sections.append(renderCategory(category, entries, text));
    }
    setLanguage(language);
    catalogue.replaceChildren(sections);
    configureBasket(recipes, language, text.close);
    configureFilters(recipes, filters, language);
    search.hidden = false;
    configureQuiz(recipes, language, signal);
    restoreCataloguePosition();
    position = undefined;
  } catch {
    if (signal.aborted) return;
    showCatalogueStatus(language, text.error + " ");
    const retry = element("button", text.retry);
    /** Retry loading the same catalogue language. */
    retry.addEventListener("click", () => loadCatalogue(language));
    status.append(retry);
  } finally {
    if (!signal.aborted) catalogue.removeAttribute("aria-busy");
  }
}

const sidebar = window.matchMedia("(width > 56rem)");
const panels = search.querySelectorAll("details");
function arrangeFilters() {
  const focused = document.activeElement;
  for (const panel of panels) {
    if (!sidebar.matches && panel.contains(focused)) panel.querySelector("summary").focus();
    panel.open = sidebar.matches;
  }
}
sidebar.addEventListener("change", arrangeFilters);
arrangeFilters();

for (const panel of panels) {
  /** Close an open filter panel on Escape and return focus to its summary. */
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape" && panel.open) {
      panel.open = false;
      panel.querySelector("summary").focus();
    }
  });
}

for (const button of languages.querySelectorAll("button")) {
  /** Save and load the selected language, including an open guide. */
  button.addEventListener("click", () => {
    if (button.lang === requestedLanguage) return;
    rememberLanguage(window, button.lang);
    loadCatalogue(button.lang);
    if (!guide.hidden) loadGuide(button.lang);
  });
}
for (const button of ageGateLanguages.querySelectorAll("button")) {
  button.addEventListener("click", () => setLanguage(button.lang));
}
// Keep keyboard and reading order aligned with the stacked navbar.
const brand = navigation.querySelector("#brand");
const stackedNav = window.matchMedia("(max-width: 64rem)");
const narrowNav = window.matchMedia("(max-width: 38rem)");
function arrangeNavigation() {
  const focused = document.activeElement;
  const helpLink = navigation.querySelector("#nav-help");
  if (narrowNav.matches) navigation.append(brand, helpLink, searchBar);
  else if (stackedNav.matches) {
    navigation.prepend(brand);
    navigation.append(searchBar);
  } else navigation.prepend(brand, searchBar);
  if (!narrowNav.matches) navigation.querySelector("#quiz-toggle").after(helpLink);
  if (brand.contains(focused) || searchBar.contains(focused) || focused === helpLink)
    focused.focus({ preventScroll: true });
}
stackedNav.addEventListener("change", arrangeNavigation);
narrowNav.addEventListener("change", arrangeNavigation);
arrangeNavigation();
navigation.hidden = false;

// Leave room for the catalogue on short screens and at high zoom.
function sizeNavigation() {
  const height = navigation.offsetHeight;
  const pinned = height < window.innerHeight / 2;
  navigation.style.setProperty("--search-height", searchBar.offsetHeight + "px");
  navigation.classList.toggle("pinned", pinned);
  document.documentElement.style.setProperty("--nav-height", `${pinned ? height : 0}px`);
}
new ResizeObserver(sizeNavigation).observe(navigation);
window.addEventListener("resize", sizeNavigation);

function updateFloatingLink() {
  floatTop.hidden =
    window.scrollY < window.innerHeight ||
    !catalogue.querySelector("section:not([hidden])") ||
    catalogue.getBoundingClientRect().bottom < window.innerHeight;
}
window.addEventListener("resize", updateFloatingLink);
let lastScroll = 0;
function updateNavigation() {
  updateFloatingLink();
  const y = Math.max(0, window.scrollY);
  if (!stackedNav.matches || y <= navigation.offsetHeight) {
    navigation.classList.remove("retracted");
  } else if (Math.abs(y - lastScroll) < 8) {
    return;
  } else {
    navigation.classList.toggle("retracted", y > lastScroll);
  }
  lastScroll = y;
}
window.addEventListener("scroll", updateNavigation);
stackedNav.addEventListener("change", updateNavigation);

const initialLanguage = preferredLanguage(window);
setLanguage(initialLanguage);
let started = false;
/** Load the catalogue once after age confirmation. */
function enterCatalogue() {
  if (started) return;
  started = true;
  loadCatalogue(document.documentElement.lang);
}

/** Save the age confirmation for 180 days when cookies are available. */
function rememberAgeConfirmation() {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${ageCookie}=1; Max-Age=15552000; Path=/; SameSite=Lax${secure}`;
}

ageGate.addEventListener("cancel", event => event.preventDefault());
ageGateConfirm.addEventListener("click", () => {
  if (ageGateRemember.checked) rememberAgeConfirmation();
  ageGate.close();
  enterCatalogue();
});
ageGateDecline.addEventListener("click", () => {
  ageGateFeedback.textContent = labels[document.documentElement.lang].ageDeclined;
  ageGateConfirm.disabled = true;
  ageGateDecline.disabled = true;
  ageGateRemember.disabled = true;
});
if (document.cookie.split(";").some(cookie => cookie.trim() === `${ageCookie}=1`)) {
  enterCatalogue();
} else {
  ageGate.showModal();
}
