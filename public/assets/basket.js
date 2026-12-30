import { renderChecklist } from "./checklist.js";
import { configurePlanner } from "./planner.js";
import { recipeName } from "./catalogue.js";
import { setServings } from "./shopping-state.js";
import { openShoppingStorage } from "./shopping-storage.js";

const copy = {
  pl: {
    title: "Koszyk",
    add: "Dodaj do koszyka",
    edit: "Zmień liczbę porcji",
    more: "Dodaj porcję",
    less: "Odejmij porcję",
    remove: "Usuń",
    total: "Liczba porcji",
    empty: "Dodaj drinki przyciskiem + przy przepisie.",
    warning: "Zmiany są dostępne tylko do odświeżenia strony.",
  },
  en: {
    title: "Basket",
    add: "Add to basket",
    edit: "Edit servings",
    more: "Add a serving",
    less: "Subtract a serving",
    remove: "Remove",
    total: "Total servings",
    empty: "Use + beside a recipe to add a drink.",
    warning: "Changes will be lost on reload.",
  },
  it: {
    title: "Carrello",
    add: "Aggiungi al carrello",
    edit: "Modifica porzioni",
    more: "Aggiungi una porzione",
    less: "Riduci di una porzione",
    remove: "Rimuovi",
    total: "Porzioni totali",
    empty: "Usa + accanto alla ricetta per aggiungere un drink.",
    warning: "Le modifiche andranno perse ricaricando la pagina.",
  },
};

let storage;

export function configureBasket(recipes, language, close) {
  storage ??= openShoppingStorage();
  const { list } = storage;
  const text = copy[language];
  const toggle = document.querySelector("#basket");
  const panel = document.querySelector("#basket-panel");
  const rows = panel.querySelector("ul");
  const done = panel.querySelector("form button");
  done.textContent = close;
  panel.querySelector("h2").textContent = text.title;
  const names = new Map(recipes.map(recipe => [recipe.number, recipeName(recipe)]));
  const buttons = new Map();
  function show() {
    planner.showList();
    panel.showModal();
  }
  toggle.onclick = show;
  toggle.hidden = false;

  function change(id, count) {
    list.save(setServings(list.read(), id, count));
    planner.notice();
    refresh();
  }

  for (const id of names.keys()) {
    const button = document.createElement("button");
    button.className = "basket-add";
    document.getElementById("recipe-" + id).append(button);
    buttons.set(id, button);
    button.onclick = () => {
      if (button.dataset.selected) show();
      else {
        change(id, 1);
        if (list.status !== "saved") show();
      }
    };
  }

  function refresh() {
    const record = list.read();
    renderChecklist(
      panel.querySelector("#personal-orders details"),
      record,
      language,
      text.warning,
    );
    const { drinks } = record;
    const quantities = new Map(drinks.map(d => [d.recipeId, d.servings]));
    toggle.querySelector("span").textContent = drinks.length;
    toggle.title = text.title;
    toggle.setAttribute("aria-label", text.title + " · " + drinks.length);
    for (const [id, button] of buttons) {
      const count = quantities.get(id);
      button.dataset.selected = count || "";
      button.textContent = count || "+";
      button.title = (count ? text.edit : text.add) + " · " + names.get(id);
      button.setAttribute("aria-label", button.title + (count ? " · " + count : ""));
    }
    const total = drinks.reduce((sum, d) => sum + d.servings, 0);
    panel.querySelector("p").textContent = total ? text.total + " · " + total : text.empty;
    rows.replaceChildren();
    drinks.forEach(({ recipeId, servings }, index) => {
      const row = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = names.get(recipeId);
      const amount = document.createElement("span");
      amount.textContent = servings;
      function step(delta, label) {
        const button = document.createElement("button");
        button.textContent = delta > 0 ? "+" : "−";
        button.setAttribute("aria-label", label + " · " + name.textContent);
        button.onclick = () => {
          change(recipeId, servings + delta);
          const next = rows.children[index] ?? rows.lastElementChild;
          const target = next?.querySelectorAll("button")[delta > 0 ? 1 : 0];
          (target ?? done).focus();
        };
        return button;
      }
      row.append(
        name,
        step(-1, servings === 1 ? text.remove : text.less),
        amount,
        step(1, text.more),
      );
      rows.append(row);
    });
  }
  const planner = configurePlanner(panel, storage, names, language, text, refresh);
  refresh();
}
