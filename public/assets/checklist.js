import ingredients from "../data/ingredients.json" with { type: "json" };
import { calculateShoppingList } from "./shopping-list.js";
import { partyInventory } from "./shopping-state.js";

export const groups = [
  {
    en: "Spirits",
    pl: "Alkohole mocne",
    it: "Distillati",
    ids: "gin cognac whiskey vodka rum pisco white-rum bourbon irish-whiskey straight-rye-50 tequila jameson olmeca-silver coconut-rum",
  },
  {
    en: "Liqueurs & aperitifs",
    pl: "Likiery i aperitify",
    it: "Liquori e aperitivi",
    ids: "aperitivo lychee-liqueur peach-liqueur limoncello passoa malibu aperol amaretto triple-sec campari coffee-liqueur kahlua galliano-espresso cointreau",
  },
  { en: "Wine", pl: "Wino", it: "Vino", ids: "dry-red-wine prosecco" },
  {
    en: "Juices & syrups",
    pl: "Soki i syropy",
    it: "Succhi e sciroppi",
    ids: "lemon-juice agave-syrup grenadine orange-juice simple-syrup lime-juice white-peach-puree fresh-lime-juice lime-or-lemon pineapple-juice passion-fruit-puree honey grapefruit-juice",
  },
  {
    en: "Mixers & coffee",
    pl: "Napoje i kawa",
    it: "Bevande e caffè",
    ids: "soda-water cola black-coffee espresso strong-espresso non-alcoholic-ginger-beer sparkling-white-grape-juice still-water green-tea coconut-water",
  },
  {
    en: "Fresh ingredients",
    pl: "Świeże składniki",
    it: "Ingredienti freschi",
    ids: "grapes egg-white basil mint lemon thick-cream jalapeno fresh-mint passion-fruit-pulp",
  },
  {
    en: "Other",
    pl: "Pozostałe",
    it: "Altro",
    ids: "crushed-ice sugar angostura-orange rim-salt cream-of-coconut coconut-milk",
  },
];

const titles = { en: "Shopping list", pl: "Lista zakupów", it: "Lista della spesa" };
// Standalone shopping labels for terms that include a serving size or an abbreviation.
const labels = {
  lemon: { en: "Lemon", pl: "Cytryna", it: "Limone" },
  "lemon-juice": { pl: "Sok z cytryny" },
  "lime-juice": { pl: "Sok z limonki" },
  "orange-juice": { pl: "Sok z pomarańczy" },
  "agave-syrup": { pl: "Syrop z agawy" },
  "lychee-liqueur": { pl: "Likier liczi" },
  "peach-liqueur": { pl: "Likier brzoskwiniowy" },
  grapes: { pl: "Winogrona" },
  cola: { pl: "Cola" },
  basil: { pl: "Liście bazylii" },
  mint: { pl: "Liście mięty" },
  bourbon: { pl: "Bourbon" },
  "irish-whiskey": { pl: "Irlandzka whiskey" },
  "black-coffee": { pl: "Gorąca czarna kawa" },
  "thick-cream": { pl: "Schłodzona gęsta śmietanka" },
  "coffee-liqueur": { pl: "Likier kawowy" },
  kahlua: { pl: "Likier kawowy Kahlúa" },
  "straight-rye-50": { pl: "Żytnia whiskey (50% alk.)" },
  "galliano-espresso": { pl: "Likier kawowy Galliano Espresso" },
  "fresh-lime-juice": { pl: "Świeży sok z limonki" },
  tequila: { pl: "Tequila" },
  "olmeca-silver": { pl: "Tequila Olmeca Silver" },
  "lime-or-lemon": { pl: "Sok z limonki lub cytryny" },
  sugar: { en: "Sugar", pl: "Cukier", it: "Zucchero" },
  "angostura-orange": {
    en: "Angostura Orange Bitters",
    pl: "Angostura Orange Bitters",
    it: "Angostura Orange Bitters",
  },
  jameson: {
    en: "Jameson Original Irish whiskey",
    pl: "Irlandzka whiskey Jameson Original",
    it: "Whiskey irlandese Jameson Original",
  },
  "pineapple-juice": { pl: "Sok ananasowy" },
  "passion-fruit-puree": { pl: "Niesłodzone purée z marakui" },
  "coconut-rum": { pl: "Rum kokosowy" },
  "cream-of-coconut": { pl: "Słodzony krem kokosowy" },
  "non-alcoholic-ginger-beer": { pl: "Bezalkoholowe piwo imbirowe" },
  "coconut-milk": { pl: "Mleczko kokosowe" },
  honey: { pl: "Miód" },
  "passion-fruit-pulp": {
    en: "Passion fruit pulp",
    pl: "Miąższ z marakui",
    it: "Polpa di frutto della passione",
  },
  "still-water": { pl: "Woda niegazowana" },
};

const singular = {
  teaspoon: { en: "tsp", pl: "łyżeczka", it: "cucchiaino" },
  measure: { en: "measure", pl: "miarka", it: "misurino" },
  dash: { en: "dash", pl: "dash", it: "spruzzo" },
};
const manyPolish = { teaspoon: "łyżeczek", measure: "miarek", dash: "dashy" };
const plural = {
  teaspoon: { en: "tsp", pl: "łyżeczki", it: "cucchiaini" },
  measure: { en: "measures", pl: "miarki", it: "misurini" },
  dash: { en: "dashes", pl: "dashe", it: "spruzzi" },
};

export function describeItem({ id, amount, unit }, language) {
  const source = ingredients[id][language];
  const term = Array.isArray(source) ? source[0] : source;
  if (amount === null) return [id === "cola" ? source[1] : term, ""];
  const name = labels[id]?.[language] ?? term;
  let suffix = unit === "ml" || unit === "fl oz" ? unit : "";
  if (plural[unit]) {
    const form = new Intl.PluralRules(language).select(amount);
    suffix = (form === "one" ? singular : plural)[unit][language];
    if (language === "pl" && form === "many") suffix = manyPolish[unit];
  }
  return [name, [amount, suffix].filter(Boolean).join(" ")];
}

const key = row => JSON.stringify([row.id, row.unit]);
function fraction(value) {
  if (!/^[1-9]\d{0,16}(\/[23])?$/.test(String(value))) return [0n, 1n];
  return String(value).split("/").map(BigInt);
}

export function remainingChecks(rows, previous) {
  const checked = new Map();
  for (const row of rows) {
    const id = key(row);
    if (!previous.has(id)) continue;
    const old = previous.get(id);
    if (row.amount === null) {
      if (old === null) checked.set(id, null);
      continue;
    }
    const [a, b = 1n] = fraction(old);
    const [c, d = 1n] = fraction(row.amount);
    if (a * d >= c * b) checked.set(id, row.amount);
  }
  return checked;
}

const states = new Map();
const progressKey = record => "miscelato.checks." + record.format;
export function clearProgress(record, browser = globalThis) {
  const slot = progressKey(record);
  states.delete(slot);
  try {
    browser.localStorage.removeItem(slot);
    return true;
  } catch {
    return false;
  }
}

function progress(record, rows) {
  const slot = progressKey(record);
  if (!states.has(slot)) {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(slot));
    } catch {
      saved = null;
    }
    states.set(slot, saved);
  }
  const saved = states.get(slot);
  let previous = new Map();
  if (saved?.id === record.id && Array.isArray(saved.items)) {
    try {
      previous = new Map(saved.items);
    } catch {
      previous.clear();
    }
  }
  const checks = remainingChecks(rows, previous);
  function save() {
    const data = { id: record.id, items: [...checks] };
    states.set(slot, data);
    try {
      localStorage.setItem(slot, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
  if (previous.size && JSON.stringify([...previous]) !== JSON.stringify([...checks])) save();
  return { checks, save };
}

const sharing = {
  pl: { copy: "Kopiuj listę", copied: "Skopiowano", manual: "Skopiuj zaznaczony tekst." },
  en: { copy: "Copy list", copied: "Copied", manual: "Copy the selected text." },
  it: { copy: "Copia lista", copied: "Lista copiata", manual: "Copia il testo selezionato." },
};

function groupRows(rows, language) {
  return groups
    .map(group => {
      const ids = group.ids.split(" ");
      return { title: group[language], items: rows.filter(row => ids.includes(row.id)) };
    })
    .filter(section => section.items.length);
}

export function checklistText(rows, language, checks) {
  const lines = [titles[language]];
  for (const { title, items } of groupRows(rows, language)) {
    lines.push("", title);
    for (const row of items) {
      const [name, quantity] = describeItem(row, language);
      lines.push([checks.has(key(row)) ? "☑" : "☐", name, quantity].filter(Boolean).join(" "));
    }
  }
  return lines.join("\n");
}

export function renderChecklist(panel, record, language, warning) {
  const rows = record.guests ? partyInventory(record) : calculateShoppingList(record.drinks);
  const { checks, save } = progress(record, rows);
  panel.hidden = !rows.length;
  const summary = panel.querySelector("summary");
  const body = panel.querySelector("div");
  body.replaceChildren();
  function update() {
    summary.textContent = titles[language] + " · " + checks.size + " / " + rows.length;
  }
  update();
  const message = document.createElement("span");
  message.setAttribute("role", "status");
  body.append(message);
  const sections = groupRows(rows, language);
  const copy = document.createElement("button");
  const feedback = document.createElement("span");
  feedback.setAttribute("role", "status");
  const manual = document.createElement("textarea");
  manual.hidden = true;
  manual.readOnly = true;
  manual.setAttribute("aria-label", titles[language]);
  const words = sharing[language];
  copy.className = "copy-list";
  copy.innerHTML = `<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor"
    stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <g><rect x="7" y="7" width="10" height="11" rx="2"/><path d="M4 13H3a1 1 0 0 1-1-1V4a2 2 0 0 1 2-2h8a1 1 0 0 1 1 1v1"/></g>
    <path d="m3 10 5 5 9-10"/>
  </svg>`;
  const caption = document.createElement("span");
  caption.setAttribute("aria-live", "polite");
  copy.append(caption);
  let timer;
  function resetCopy() {
    clearTimeout(timer);
    copy.classList.remove("copied");
    caption.textContent = words.copy;
    manual.hidden = true;
    feedback.textContent = "";
  }
  resetCopy();
  body.append(copy, feedback, manual);
  copy.onclick = async () => {
    const text = checklistText(rows, language, checks);
    try {
      await navigator.clipboard.writeText(text);
      resetCopy();
      copy.classList.add("copied");
      caption.textContent = words.copied;
      timer = setTimeout(resetCopy, 2000);
    } catch {
      resetCopy();
      feedback.textContent = words.manual;
      manual.value = text;
      manual.hidden = false;
      manual.focus();
      manual.select();
    }
  };
  for (const { title, items } of sections) {
    const heading = document.createElement("h2");
    heading.textContent = title;
    body.append(heading);
    for (const row of items) {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = checks.has(key(row));
      const [name, quantity] = describeItem(row, language);
      const amount = document.createElement("strong");
      amount.textContent = quantity;
      label.append(box, name[0].toLocaleUpperCase(language) + name.slice(1), amount);
      box.onchange = () => {
        if (box.checked) checks.set(key(row), row.amount);
        else checks.delete(key(row));
        resetCopy();
        message.textContent = save() ? "" : warning;
        update();
      };
      body.append(label);
    }
  }
}
