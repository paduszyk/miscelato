import { groupRecipes } from "./catalogue.js";
import { labels, preferredLanguage, rememberLanguage } from "./language.js";

const navigation = document.querySelector("nav");
const status = document.querySelector('[role="status"]');
const catalogue = document.querySelector("#catalogue");

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function renderCategory(category, recipes) {
  const section = document.createElement("section");
  const list = document.createElement("ul");
  for (const { number, name, taste } of recipes) {
    const item = document.createElement("li");
    item.id = `recipe-${number}`;
    item.append(element("span", String(number).padStart(2, "0")), element("h3", name));
    if (taste) item.append(element("p", taste));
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
  document.querySelector("footer span").textContent = text.variant;
  document.querySelector("footer a").textContent = text.top;
}

function visibleRecipe() {
  const edge = navigation.getBoundingClientRect().bottom;
  for (const item of catalogue.querySelectorAll("li")) {
    const { top, bottom } = item.getBoundingClientRect();
    if (bottom > edge && top < window.innerHeight) return { id: item.id, top };
  }
}

let request;
let position;

async function loadCatalogue(language) {
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  const text = labels[language];
  position = visibleRecipe() ?? position;
  catalogue.replaceChildren();
  setLanguage(language);
  status.textContent = text.loading;
  try {
    const response = await fetch(`./data/recipes.${language}.json`, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const groups = groupRecipes(await response.json());
    if (signal.aborted) return;
    if (!groups.size) {
      status.textContent = text.empty;
      return;
    }

    const sections = document.createDocumentFragment();
    for (const [category, recipes] of groups) {
      sections.append(renderCategory(category, recipes));
    }
    catalogue.replaceChildren(sections);
    status.textContent = "";
    if (position) {
      const item = document.getElementById(position.id);
      if (item) window.scrollBy(0, item.getBoundingClientRect().top - position.top);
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

for (const button of navigation.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    if (button.lang === document.documentElement.lang) return;
    rememberLanguage(window, button.lang);
    loadCatalogue(button.lang);
  });
}
navigation.hidden = false;
loadCatalogue(preferredLanguage(window));
