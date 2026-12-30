/** @file Browser entry point for catalogue, language, guide, and quiz interaction. */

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
const cookiePanel = document.querySelector("#age-gate .cookie-info");
const cookieNotice = document.querySelector(".cookie-notice");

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
const reset = search.querySelector("button");
const status = document.querySelector('[role="status"]');

const catalogue = document.querySelector("#catalogue");
const quizSection = document.querySelector("#quiz");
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
  quizSection.hidden = false;

  /** Render the current question or result and optionally move focus to it. */
  function render(focus = true) {
    const title = element("h2", quiz.quizTitle);
    clearTimeout(quizResultTimer);
    const wait = answers.length === roundLength ? resultWait(quizFinishedAt) : 0;
    if (wait) {
      const loading = element("p", text.loading);
      loading.className = "quiz-loading";
      loading.setAttribute("role", "status");
      loading.tabIndex = -1;
      panel.replaceChildren(title, loading);
      if (focus) loading.focus();
      quizResultTimer = setTimeout(() => {
        if (!signal.aborted) render(!panel.hidden && panel.contains(document.activeElement));
      }, wait);
      return;
    }
    const step = quizStep(quiz, answers, recipes, questionOrder);
    const heading = element("h3", step.recipe ? recipeName(step.recipe) : step.prompt);
    heading.tabIndex = -1;
    panel.replaceChildren(title);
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
        heading.scrollIntoView({ block: "start" });
      };
      const back = element("button", text.backToMenu);
      /** Close the quiz and return focus to catalogue search. */
      back.onclick = () => {
        quizToggle.click();
        query.focus();
      };
      const restart = element("button", quiz.retry);
      /** Draw a new round and clear previous answers. */
      restart.onclick = () => {
        quizRecipeOpen = false;
        quizFinishedAt = undefined;
        answers.length = 0;
        questionOrder = drawQuestions(quiz.questions);
        render();
      };
      const actions = document.createElement("div");
      actions.className = "quiz-actions";
      actions.append(back, restart);
      panel.append(heading, image, description, show, body, actions);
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
        panel.append(previous);
      }
    }
    if (focus) heading.focus();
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
    render(document.activeElement === quizToggle && !panel.hidden);
  }

  /** Toggle the quiz panel and load its content when first opened. */
  quizToggle.onclick = () => {
    panel.hidden = !panel.hidden;
    quizToggle.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden && !panel.childElementCount) load();
    else if (!panel.hidden) panel.querySelector("h3, [role=status], button")?.focus();
  };
  panel.replaceChildren();
  if (!panel.hidden) return load();
}

/** Handle Escape by closing an open result recipe or the quiz panel. */
quizSection.onkeydown = quizToggle.onkeydown = event => {
  if (event.key === "Escape" && !panel.hidden) {
    const show = panel.querySelector(".show-recipe[aria-expanded=true]");
    if (show) {
      show.click();
      show.focus();
      return;
    }
    quizToggle.click();
    quizToggle.focus();
  }
};

/** Build a recipe disclosure with its summary and localized details. */
function renderRecipe(recipe, text) {
  const { number, taste } = recipe;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.id = `summary-${number}`;
  const heading = document.createElement("h3");
  heading.append(element("span", String(recipe.displayNumber).padStart(2, "0")));
  if (recipe.image) heading.append(watercolor(watercolorPath(recipe), recipe.seal));
  const title = element("span", recipeName(recipe));
  if (taste) title.append(element("i", taste));
  heading.append(title);
  summary.append(heading);

  const body = recipeBody(recipe, text);
  const close = element("button", text.close);
  /** Close the recipe disclosure and return focus to its summary. */
  function collapse() {
    details.open = false;
    summary.focus();
  }
  close.addEventListener("click", collapse);
  /** Close an expanded recipe when Escape is pressed inside it. */
  details.addEventListener("keydown", event => {
    if (event.key === "Escape" && details.open) collapse();
  });
  body.append(close);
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
  body.append(list);
  for (const note of notes) {
    const paragraph = element("p", note);
    if (note === text.variant) paragraph.className = "variant";
    body.append(paragraph);
  }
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
  searchBar.hidden = quizToggle.hidden = opening || quizSection.hidden;
  updateViewLabels(labels[language]);
  if (opening) loadGuide(requestedLanguage);
  else guideRequest?.abort();
  guideToggle.focus({ preventScroll: true });
  window.scrollTo(0, opening ? 0 : menuScroll);
}

guideToggle.onclick = guideBack.onclick = toggleGuide;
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
  document.querySelector("#catalogue-notes a").textContent = text.top;
  document.querySelector("#suggest span").textContent = text.suggest;
  document.querySelector("#bug-report span").textContent = text.reportBug;
  document.querySelector("#feature-request span").textContent = text.requestFeature;
  document.querySelector("#age-gate-title").textContent = text.ageTitle;
  document.querySelector("#age-gate-message").textContent = text.ageMessage;
  cookiePanel.querySelector("summary").textContent = text.cookieTitle;
  cookiePanel.querySelector("p").textContent = text.cookieInfo;
  cookieNotice.textContent = text.cookieInfo;
  cookieNotice.hidden = false;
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

  /** Recompute the matches and refresh the filter labels and controls. */
  function refresh() {
    const activeBases = selectedKeys(bases);
    const activeFlavors = selectedKeys(flavors);
    const activeCategories = selectedKeys(categories);
    categoryLabel.textContent = selectionLabel(filters.categories, activeCategories, language);
    baseLabel.textContent = selectionLabel(filters.bases, activeBases, language);
    flavorLabel.textContent = selectionLabel(filters.flavors, activeFlavors, language);
    const matches = filterRecipes(
      recipes,
      filters.recipes,
      query.value,
      activeBases,
      activeFlavors,
      new Set(Array.from(activeCategories, key => filters.categories[key][language])),
    );
    reset.disabled =
      !query.value && !activeBases.size && !activeFlavors.size && !activeCategories.size;
    updateResults(matches, text);
  }

  query.oninput = refresh;
  bases.onchange = refresh;
  flavors.onchange = refresh;
  categories.onchange = refresh;
  /** Clear all filters and return focus to search. */
  reset.onclick = () => {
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
  count.value = text.count + matches.length;
  const first = catalogue.querySelector("li:not([hidden]) summary");
  skipFilters.hidden = !first;
  if (first) skipFilters.href = `#${first.id}`;
  status.textContent = matches.length ? "" : text.noResults;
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
  const quizVisible = !panel.hidden && panel.getBoundingClientRect().bottom > 0;
  position = quizVisible ? undefined : visibleRecipe();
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
  quizSection.hidden = true;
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
    // Keep saved order IDs stable when new drinks are inserted into the menu.
    for (const [index, recipe] of recipes.entries()) {
      recipe.displayNumber = index + 1;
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
    const quizLoad = configureQuiz(recipes, language, signal);
    restoreCataloguePosition();
    if (quizLoad) {
      await quizLoad;
      if (signal.aborted) return;
      restoreCataloguePosition();
    }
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

for (const panel of search.querySelectorAll("details")) {
  panel.open = window.matchMedia("(width > 56rem)").matches;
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
function arrangeNavigation() {
  const focused = document.activeElement;
  if (stackedNav.matches) navigation.append(brand, searchBar);
  else navigation.prepend(brand, searchBar);
  if (brand.contains(focused) || searchBar.contains(focused))
    focused.focus({ preventScroll: true });
}
stackedNav.addEventListener("change", arrangeNavigation);
arrangeNavigation();
navigation.hidden = false;

// Leave room for the catalogue on short screens and at high zoom.
function sizeNavigation() {
  const height = navigation.offsetHeight;
  const pinned = height < window.innerHeight / 2;
  navigation.classList.toggle("pinned", pinned);
  document.documentElement.style.setProperty("--nav-height", `${pinned ? height : 0}px`);
}
new ResizeObserver(sizeNavigation).observe(navigation);
window.addEventListener("resize", sizeNavigation);

let lastScroll = 0;
function updateNavigation() {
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

/** Save the age confirmation for six months when cookies are available. */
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
