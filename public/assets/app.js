import { filterRecipes, groupRecipes, recipeDetails, watercolorPath } from "./catalogue.js";
import { labels, preferredLanguage, rememberLanguage, selectionLabel } from "./language.js";
import { quizStep } from "./quiz.js";

const navigation = document.querySelector("nav");
const languages = navigation.querySelector('[role="group"]');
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
const query = search.querySelector("input");
const skipFilters = search.querySelector("#skip-filters");
const bases = search.querySelector("#bases");
const flavors = search.querySelector("#flavors");
const count = search.querySelector("output");
const reset = search.querySelector("button");
const status = document.querySelector('[role="status"]');
const catalogue = document.querySelector("#catalogue");
const quizSection = document.querySelector("#quiz");
const quizToggle = quizSection.querySelector("button");
const panel = document.querySelector("#quiz-panel");
const answers = [];
let quizRecipeOpen = false;

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function configureQuiz(recipes, language, signal) {
  const text = labels[language];
  let quiz;
  quizToggle.textContent = text.quiz;
  quizSection.hidden = false;

  function render(focus = true) {
    const step = quizStep(quiz, answers, recipes);
    const title = element("h2", quiz.quizTitle);
    const heading = element("h3", step.recipe ? step.recipe.name : step.prompt);
    heading.tabIndex = -1;
    panel.replaceChildren(title);
    if (step.recipe) {
      const image = watercolor(watercolorPath(step.recipe));
      const description = element("p", step.description);
      const show = document.createElement("button");
      show.className = "show-recipe";
      const body = recipeBody(step.recipe, text);
      body.id = "quiz-recipe";
      show.setAttribute("aria-controls", body.id);
      function setOpen(open) {
        quizRecipeOpen = open;
        image.hidden = open;
        description.hidden = open;
        body.hidden = !open;
        show.setAttribute("aria-expanded", String(open));
        show.textContent = open ? text.close : quiz.show;
      }
      setOpen(quizRecipeOpen);
      show.onclick = () => {
        setOpen(!quizRecipeOpen);
        heading.scrollIntoView({ block: "start" });
      };
      const back = element("button", text.backToMenu);
      back.onclick = () => {
        quizToggle.click();
        query.focus();
      };
      const restart = element("button", quiz.retry);
      restart.onclick = () => {
        quizRecipeOpen = false;
        answers.length = 0;
        render();
      };
      const actions = document.createElement("div");
      actions.className = "quiz-actions";
      actions.append(back, restart);
      panel.append(heading, image, description, show, body, actions);
    } else {
      const progress = element(
        "small",
        `${text.question} ${step.number} / ${quiz.questions.length}`,
      );
      heading.prepend(progress);
      const choices = document.createElement("div");
      choices.className = "choices";
      step.choices.forEach((choice, index) => {
        const button = element("button", choice);
        button.onclick = () => {
          answers.push(index);
          render();
        };
        choices.append(button);
      });
      panel.append(heading, choices);
      if (answers.length) {
        const previous = element("button", text.previous);
        previous.onclick = () => {
          answers.pop();
          render();
        };
        panel.append(previous);
      }
    }
    if (focus) heading.focus();
  }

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
    if (!signal.aborted) render(document.activeElement === quizToggle && !panel.hidden);
  }

  quizToggle.onclick = () => {
    panel.hidden = !panel.hidden;
    quizToggle.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden && !panel.childElementCount) load();
  };
  panel.replaceChildren();
  if (!panel.hidden) return load();
}

quizSection.onkeydown = event => {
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

function renderRecipe(recipe, text) {
  const { number, name, taste } = recipe;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.id = `summary-${number}`;
  const heading = document.createElement("h3");
  heading.append(element("span", String(number).padStart(2, "0")));
  if (recipe.image) heading.append(watercolor(watercolorPath(recipe)));
  const title = element("span", name);
  if (taste) title.append(element("i", taste));
  heading.append(title);
  summary.append(heading);

  const body = recipeBody(recipe, text);
  const close = element("button", text.close);
  function collapse() {
    details.open = false;
    summary.focus();
  }
  close.addEventListener("click", collapse);
  details.addEventListener("keydown", event => {
    if (event.key === "Escape" && details.open) collapse();
  });
  body.append(close);
  details.append(summary, body);
  return details;
}

function recipeBody(recipe, text) {
  const body = document.createElement("div");
  const { fields, notes } = recipeDetails(recipe, text);
  const list = document.createElement("dl");
  for (const [label, value] of fields) {
    list.append(element("dt", label), element("dd", value));
  }
  body.append(list);
  for (const note of notes) body.append(element("p", note));
  return body;
}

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

function updateHeading(text) {
  const title = guide.hidden ? text.menu : text.guide;
  document.title = `Miscelato — ${title}`;
  document.querySelector("header p").textContent = title;
  guideToggle.textContent = guide.hidden ? text.guide : text.backToMenu;
  guideToggle.setAttribute("aria-expanded", String(!guide.hidden));
}

function watercolor(path) {
  const frame = document.createElement("span");
  frame.className = "watercolor";
  const image = document.createElement("img");
  image.alt = "";
  image.src = path;
  frame.append(image);
  return frame;
}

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
      Array.from(topics.children).forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === index));
      });
    }
    sections.forEach(([title], index) => {
      const button = element("button", title);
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
    retry.onclick = () => loadGuide(language);
    message.replaceChildren(text.guideError + " ", retry);
  }
}

function toggleGuide() {
  const language = document.documentElement.lang;
  const opening = guide.hidden;
  if (opening) menuScroll = window.scrollY;
  guide.hidden = !opening;
  menu.hidden = opening;
  updateHeading(labels[language]);
  if (opening) loadGuide(requestedLanguage);
  else guideRequest?.abort();
  guideToggle.focus({ preventScroll: true });
  window.scrollTo(0, opening ? 0 : menuScroll);
}

guideToggle.onclick = guideBack.onclick = toggleGuide;
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !guide.hidden) toggleGuide();
});

function setLanguage(language) {
  const text = labels[language];
  document.documentElement.lang = language;
  updateHeading(text);
  languages.setAttribute("aria-label", text.language);
  for (const button of languages.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.lang === language));
  }
  query.setAttribute("aria-label", text.search);
  query.placeholder = text.placeholder;
  skipFilters.textContent = text.skipFilters;
  reset.textContent = text.reset;
  document.querySelector("#catalogue-notes span").textContent = text.variant;
  document.querySelector("#catalogue-notes a").textContent = text.top;
  document.querySelector("#author-label").textContent = text.author;
  document.querySelector(".credits a").setAttribute("aria-label", text.repository);
}

function selectedKeys(group) {
  return new Set(Array.from(group.querySelectorAll(":checked"), input => input.value));
}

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

function configureFilters(recipes, filters, language) {
  const text = labels[language];
  const baseLabel = renderOptions(bases, filters, language);
  const flavorLabel = renderOptions(flavors, filters, language);

  function refresh() {
    const activeBases = selectedKeys(bases);
    const activeFlavors = selectedKeys(flavors);
    baseLabel.textContent = selectionLabel(filters.bases, activeBases, language);
    flavorLabel.textContent = selectionLabel(filters.flavors, activeFlavors, language);
    const matches = filterRecipes(
      recipes,
      filters.recipes,
      query.value,
      activeBases,
      activeFlavors,
    );
    reset.disabled = !query.value && !activeBases.size && !activeFlavors.size;
    updateResults(matches, text);
  }

  query.oninput = refresh;
  bases.onchange = refresh;
  flavors.onchange = refresh;
  reset.onclick = () => {
    query.value = "";
    for (const input of search.querySelectorAll(":checked")) input.checked = false;
    refresh();
    query.focus();
  };
  refresh();
}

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

function visibleRecipe() {
  const edge = navigation.getBoundingClientRect().bottom;
  let first;
  for (const item of catalogue.querySelectorAll("li")) {
    const { top, bottom } = item.getBoundingClientRect();
    if (bottom <= edge || top >= window.innerHeight) continue;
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

function rememberCataloguePosition() {
  if (!catalogue.childElementCount) return;
  expanded.clear();
  for (const details of catalogue.querySelectorAll("details[open]")) {
    expanded.add(details.parentElement.id);
  }
  const quizVisible =
    !panel.hidden &&
    panel.getBoundingClientRect().bottom > navigation.getBoundingClientRect().bottom;
  position = quizVisible ? undefined : visibleRecipe();
}

function restoreCataloguePosition() {
  if (!position || menu.hidden) return;
  const item = document.getElementById(position.id);
  if (item && !item.hidden) window.scrollBy(0, item.getBoundingClientRect().top - position.top);
}

function showCatalogueStatus(language, message) {
  rememberCataloguePosition();
  catalogue.replaceChildren();
  search.hidden = true;
  quizSection.hidden = true;
  setLanguage(language);
  status.textContent = message;
}

async function loadData(path, signal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function loadCatalogue(language) {
  request?.abort();
  request = new AbortController();
  requestedLanguage = language;
  const { signal } = request;
  const text = labels[language];
  catalogue.setAttribute("aria-busy", "true");
  if (!catalogue.childElementCount) showCatalogueStatus(language, text.loading);
  try {
    const [originals, filters, coffee] = await Promise.all([
      loadData(`./data/recipes.${language}.json`, signal),
      loadData("./data/filters.json", signal),
      loadData("./data/coffee.json", signal),
    ]);
    const recipes = originals.length ? originals.concat(coffee[language]) : originals;
    const groups = groupRecipes(recipes);
    if (signal.aborted) return;
    if (!groups.size) {
      showCatalogueStatus(language, text.empty);
      return;
    }

    rememberCataloguePosition();
    const sections = document.createDocumentFragment();
    for (const [category, entries] of groups) {
      sections.append(renderCategory(category, entries, text));
    }
    setLanguage(language);
    catalogue.replaceChildren(sections);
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
    retry.addEventListener("click", () => loadCatalogue(language));
    status.append(retry);
  } finally {
    if (!signal.aborted) catalogue.removeAttribute("aria-busy");
  }
}

for (const panel of search.querySelectorAll("details")) {
  panel.open = window.matchMedia("(width > 56rem)").matches;
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape" && panel.open) {
      panel.open = false;
      panel.querySelector("summary").focus();
    }
  });
}

for (const button of languages.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    if (button.lang === requestedLanguage) return;
    rememberLanguage(window, button.lang);
    loadCatalogue(button.lang);
    if (!guide.hidden) loadGuide(button.lang);
  });
}
navigation.hidden = false;
loadCatalogue(preferredLanguage(window));
