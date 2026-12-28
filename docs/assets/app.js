import { groupRecipes } from "./catalogue.js";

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
    item.append(element("span", String(number).padStart(2, "0")), element("h3", name));
    if (taste) item.append(element("p", taste));
    list.append(item);
  }
  section.append(element("h2", category), list);
  return section;
}

async function loadCatalogue() {
  status.textContent = "Ładowanie przepisów…";
  try {
    const response = await fetch("./data/recipes.pl.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const groups = groupRecipes(await response.json());
    if (!groups.size) {
      status.textContent = "Brak przepisów w katalogu.";
      return;
    }

    const sections = document.createDocumentFragment();
    for (const [category, recipes] of groups) {
      sections.append(renderCategory(category, recipes));
    }
    catalogue.replaceChildren(sections);
    status.textContent = "";
  } catch {
    status.textContent = "Nie udało się wczytać przepisów. ";
    const retry = element("a", "Spróbuj ponownie");
    retry.href = "./";
    status.append(retry);
  }
}

loadCatalogue();
