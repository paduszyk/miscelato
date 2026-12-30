import { renderChecklist } from "./checklist.js";
import { configurePlanner } from "./planner.js";
import { recipeName } from "./catalogue.js";
import { setServings } from "./shopping-state.js";
import { openShoppingStorage } from "./shopping-storage.js";

const copy = {
  pl: {
    title: "Koszyk",
    more: "Dodaj porcję",
    less: "Odejmij porcję",
    remove: "Usuń",
    total: "Liczba porcji",
    empty: "Dodaj drinki przyciskiem + przy przepisie.",
    warning: "Zmiany są dostępne tylko do odświeżenia strony.",
  },
  en: {
    title: "Basket",
    more: "Add a serving",
    less: "Subtract a serving",
    remove: "Remove",
    total: "Total servings",
    empty: "Use + beside a recipe to add a drink.",
    warning: "Changes will be lost on reload.",
  },
  it: {
    title: "Carrello",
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
  done.setAttribute("aria-label", close);
  done.title = close;
  panel.querySelector("h2").textContent = text.title;
  const names = new Map(recipes.map(recipe => [recipe.number, recipeName(recipe)]));
  const controls = new Map();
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

  // Only the summary determines the center, even when the recipe is open.
  const alignment = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      target.closest("li").style.setProperty("--summary-center", contentRect.height / 2 + "px");
    }
  });

  for (const [id, name] of names) {
    const group = document.createElement("div");
    group.className = "servings";
    const count = document.createElement("output");
    count.setAttribute("aria-label", name);
    function step(delta, label) {
      const button = document.createElement("button");
      button.title = label + " · " + name;
      button.setAttribute("aria-label", button.title);
      button.onclick = () => {
        const next = Number(count.value) + delta;
        if (next === 0) plus.focus({ preventScroll: true });
        change(id, next);
      };
      return button;
    }
    const minus = step(-1, text.less);
    const plus = step(1, text.more);
    group.append(minus, count, plus);
    const row = document.getElementById("recipe-" + id);
    row.append(group);
    alignment.observe(row.querySelector("summary"));
    controls.set(id, { minus, count });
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
    const total = drinks.reduce((sum, d) => sum + d.servings, 0);
    toggle.querySelector("span").textContent = total || "";
    toggle.title = text.title;
    toggle.setAttribute("aria-label", text.title + " · " + text.total + " · " + total);
    for (const [id, { minus, count }] of controls) {
      const value = quantities.get(id) ?? 0;
      minus.disabled = value === 0;
      if (count.value !== String(value)) count.value = String(value);
    }
    const status = panel.querySelector("p");
    status.classList.toggle("basket-hint", !total);
    if (total) {
      status.textContent = text.total + " · " + total;
    } else {
      const [before, after] = text.empty.split("+");
      const plus = document.createElement("strong");
      plus.textContent = "+";
      status.replaceChildren(before, plus, after);
    }
    rows.replaceChildren();
    drinks.forEach(({ recipeId, servings }, index) => {
      const row = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = names.get(recipeId);
      const group = document.createElement("div");
      group.className = "servings";
      const amount = document.createElement("output");
      amount.setAttribute("aria-label", name.textContent);
      amount.textContent = servings;
      function step(delta, label) {
        const button = document.createElement("button");
        button.title = label;
        button.setAttribute("aria-label", label + " · " + name.textContent);
        button.onclick = () => {
          change(recipeId, servings + delta);
          const next = rows.children[index] ?? rows.lastElementChild;
          const target = next?.querySelectorAll("button")[delta > 0 ? 1 : 0];
          (target ?? done).focus();
        };
        return button;
      }
      group.append(step(-1, servings === 1 ? text.remove : text.less), amount, step(1, text.more));
      row.append(name, group);
      rows.append(row);
    });
  }
  const planner = configurePlanner(panel, storage, names, language, text, refresh);
  refresh();
}
