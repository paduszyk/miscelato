import {
  filterRecipes, groupRecipes, recipeDetails, watercolorPath,
} from "./catalogue.js";
import { labels, preferredLanguage, rememberLanguage, selectionLabel } from "./language.js";

const navigation = document.querySelector("nav");
const search = document.querySelector("search");
const query = search.querySelector("input");
const skipFilters = search.querySelector("#skip-filters");
const bases = search.querySelector("#bases");
const flavors = search.querySelector("#flavors");
const count = search.querySelector("output");
const reset = search.querySelector("button");
const status = document.querySelector('[role="status"]');
const catalogue = document.querySelector("#catalogue");

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function renderRecipe(recipe, text) {
  const { number, name, taste } = recipe;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.id = `summary-${number}`;
  const heading = document.createElement("h3");
  const illustration = document.createElement("img");
  illustration.alt = "";
  illustration.src = watercolorPath(recipe);
  const title = element("span", name);
  if (taste) title.append(element("i", taste));
  heading.append(element("span", String(number).padStart(2, "0")), illustration, title);
  summary.append(heading);

  const body = document.createElement("div");
  const { fields, notes } = recipeDetails(recipe, text);
  const list = document.createElement("dl");
  for (const [label, value] of fields) {
    list.append(element("dt", label), element("dd", value));
  }
  body.append(list);
  for (const note of notes) body.append(element("p", note));

  const close = element("button", text.close);
  function collapse() {
    details.open = false;
    summary.focus();
  }
  close.addEventListener("click", collapse);
  details.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && details.open) collapse();
  });
  body.append(close);
  details.append(summary, body);
  return details;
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

function setLanguage(language) {
  const text = labels[language];
  document.documentElement.lang = language;
  document.title = `Miscelato — ${text.menu}`;
  navigation.setAttribute("aria-label", text.language);
  for (const button of navigation.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.lang === language));
  }
  document.querySelector("header p").textContent = text.menu;
  query.setAttribute("aria-label", text.search);
  query.placeholder = text.placeholder;
  skipFilters.textContent = text.skipFilters;
  reset.textContent = text.reset;
  document.querySelector("footer span").textContent = text.variant;
  document.querySelector("footer a").textContent = text.top;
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
    const matches = filterRecipes(recipes, filters.recipes, query.value, activeBases, activeFlavors);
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
let position;

async function loadData(path, signal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function loadCatalogue(language) {
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  const text = labels[language];
  if (catalogue.childElementCount) {
    expanded.clear();
    for (const details of catalogue.querySelectorAll("details[open]")) {
      expanded.add(details.parentElement.id);
    }
    position = visibleRecipe();
  }
  catalogue.replaceChildren();
  search.hidden = true;
  setLanguage(language);
  status.textContent = text.loading;
  try {
    const [recipes, filters] = await Promise.all([
      loadData(`./data/recipes.${language}.json`, signal),
      loadData("./data/filters.json", signal),
    ]);
    const groups = groupRecipes(recipes);
    if (signal.aborted) return;
    if (!groups.size) {
      status.textContent = text.empty;
      return;
    }

    const sections = document.createDocumentFragment();
    for (const [category, entries] of groups) {
      sections.append(renderCategory(category, entries, text));
    }
    catalogue.replaceChildren(sections);
    configureFilters(recipes, filters, language);
    search.hidden = false;
    if (position) {
      const item = document.getElementById(position.id);
      if (item && !item.hidden) window.scrollBy(0, item.getBoundingClientRect().top - position.top);
      position = undefined;
    }
  } catch {
    if (signal.aborted) return;
    status.textContent = text.error + " ";
    const retry = element("button", text.retry);
    retry.addEventListener("click", () => loadCatalogue(language));
    status.append(retry);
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

for (const button of navigation.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    if (button.lang === document.documentElement.lang) return;
    rememberLanguage(window, button.lang);
    loadCatalogue(button.lang);
  });
}
navigation.hidden = false;
loadCatalogue(preferredLanguage(window));
