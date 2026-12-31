import { topicLink } from "./help.js";
import { recipeName } from "./catalogue.js";

import ingredients from "../data/ingredients.json" with { type: "json" };

const units = new Map(
  Object.values(ingredients).flatMap(item =>
    [item.en, item.pl, item.it].flat().map(name => [name, item.unit]),
  ),
);

function pieces(language, quantity) {
  return { en: quantity <= 1 ? "pc" : "pcs", pl: "szt.", it: "pz." }[language];
}

const copy = {
  en: [
    "Bartender view",
    "Servings",
    "Shake",
    "Start",
    "Pause",
    "Reset",
    "Done",
    "Keep screen awake",
    "Unavailable",
  ],
  pl: [
    "Widok barmana",
    "Porcje",
    "Wstrząsanie",
    "Start",
    "Pauza",
    "Od nowa",
    "Gotowe",
    "Nie wygaszaj ekranu",
    "Niedostępne",
  ],
  it: [
    "Vista barman",
    "Porzioni",
    "Shaker",
    "Avvia",
    "Pausa",
    "Azzera",
    "Fatto",
    "Mantieni lo schermo acceso",
    "Non disponibile",
  ],
};

// Count sixths so halves and thirds stay exact across batches.
export function measures(source, count, language = "en") {
  return source.split(/ · |, /).map(line => {
    const match = line.match(/^(\d*[½⅓⅔]|\d+|half|pół|mezzo)( ml| fl oz)? (.+)$/);
    if (!match) {
      if (units.get(line) === "piece" && line.includes(" 1 "))
        return [count + " " + pieces(language, count), line.replace(" 1 ", " ")];
      return ["", line];
    }
    const [, amount, unit, name] = match;
    const fraction = { "½": 3, "⅓": 2, "⅔": 4 };
    const total =
      count *
      ((parseInt(amount) || 0) * 6 + (fraction[amount.at(-1)] ?? (/^[a-z]/.test(amount) ? 3 : 0)));
    const kind = units.get(line) ?? units.get(name);
    let suffix = unit ?? "";
    if (!unit && kind === "ml") suffix = " ml";
    if (!unit && ["piece", "leaf", "slice"].includes(kind))
      suffix = " " + pieces(language, total / 6);
    return [
      (Math.floor(total / 6) || "") + ["", "⅙", "⅓", "½", "⅔", "⅚"][total % 6] + suffix,
      name,
    ];
  });
}

const cards = {
  en: ["Make this drink", "Ingredient checklist", "Checklist & shaker timer"],
  pl: ["Przygotuj drink", "Lista składników", "Lista składników i minutnik"],
  it: ["Prepara il drink", "Lista degli ingredienti", "Lista ingredienti e timer"],
};

function usesShaker(recipe) {
  return /shak|wstrzą|agitare|agita /i.test(recipe.method);
}

export function bartenderButton(recipe, text, language) {
  const words = copy[language];
  const button = document.createElement("button");
  button.className = "pour-open";
  button.setAttribute("aria-haspopup", "dialog");
  const [action, checklist, timed] = cards[language];
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const shaker = document.createElementNS(icon.namespaceURI, "path");
  shaker.setAttribute("transform", "rotate(22 12 12)");
  shaker.setAttribute("d", "M9 5V2h6v3m-7 0h8l3 5-2 12H7L5 10zM5 10h14M9 13l.7 6");
  icon.append(shaker);
  const label = document.createElement("span");
  label.textContent = action;
  const subtitle = document.createElement("small");
  subtitle.textContent = usesShaker(recipe) ? timed : checklist;
  label.append(subtitle);
  button.append(icon, label);
  button.onclick = () => openBar(recipe, text, words, language);
  return button;
}

function openBar(
  recipe,
  text,
  [title, servings, shake, start, pause, reset, done, awake, unavailable],
  language,
) {
  const dialog = document.createElement("dialog");
  dialog.className = "pour";
  dialog.setAttribute("aria-label", title + " · " + recipeName(recipe));
  document.body.append(dialog);
  function add(tag, value = "", parent = dialog) {
    const node = document.createElement(tag);
    node.textContent = value;
    parent.append(node);
    return node;
  }
  const head = document.querySelector("#quiz > form").cloneNode(true);
  const heading = head.querySelector("h2");
  heading.removeAttribute("id");
  heading.textContent = title;
  head.querySelector("button").setAttribute("aria-label", text.close);
  dialog.append(head, topicLink("bartender", language));
  add("h3", recipeName(recipe)).className = "drink-name";

  const controls = add("div");
  add("strong", servings, controls);
  let count = 1;
  const buttons = [1, 2, 3, 4].map(n => {
    const button = add("button", n + "×", controls);
    button.onclick = () => {
      if (n !== count) {
        count = n;
        render();
        restart();
      }
    };
    return button;
  });
  const list = add("section");
  list.setAttribute("aria-label", text.ingredients);
  function render() {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", i + 1 === count));
    list.replaceChildren();
    for (const [amount, name] of measures(recipe.ingredients, count, language)) {
      const row = add("label", "", list);
      add("input", "", row).type = "checkbox";
      const [quantity, ...unit] = amount.split(" ");
      add("b", quantity, row);
      add("b", unit.join(" "), row);
      add("span", name, row);
    }
  }
  render();
  add("h3", text.method);
  add("p", recipe.method);
  if (recipe.garnish) {
    add("h3", text.garnish);
    add("p", recipe.garnish);
  }
  const timer = add("div");
  timer.className = "shake";
  if (!usesShaker(recipe)) timer.remove();
  const duration = Number(recipe.method.match(/(\d+)(?:–\d+)? se[ck]/)?.[1] ?? 12) * 1000;
  let remaining = duration,
    interval,
    deadline;
  const clock = add("strong", "", timer);
  function iconButton(label, path) {
    const button = add("button", "", timer);
    button.setAttribute("aria-label", label);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const shape = document.createElementNS(svg.namespaceURI, "path");
    shape.setAttribute("d", path);
    svg.append(shape);
    button.append(svg);
    return button;
  }
  const playPath = "M6 3l14 9-14 9Z";
  // Even-odd fill cuts the pause bars out of the shaker body.
  const shakerPath = "M9 1h6v3H9z M8 5h8l3 4H5z M5 10h14l-2 13H7z M9 13h2v7H9z M13 13h2v7h-2z";
  const toggle = iconButton(start, playPath);
  toggle.querySelector("path").setAttribute("fill-rule", "evenodd");
  const clear = iconButton(reset, "M3 4v6h6 M3 10a9 9 0 1 1 2 8");
  let audio;
  function chime() {
    if (!audio || audio.state !== "running") return;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const now = audio.currentTime;
    tone.frequency.value = 880;
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(0.23, now + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    tone.connect(volume).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 0.86);
  }
  function display() {
    clock.textContent = shake + " · " + Math.ceil(remaining / 1000) + " s";
    toggle.setAttribute("aria-label", interval ? pause : start);
    toggle.classList.toggle("running", Boolean(interval));
    toggle.querySelector("path").setAttribute("d", interval ? shakerPath : playPath);
  }
  function stop() {
    clearInterval(interval);
    interval = null;
  }
  function restart() {
    status.textContent = "";
    stop();
    remaining = duration;
    display();
  }
  function tick() {
    remaining = Math.max(0, deadline - Date.now());
    if (!remaining) {
      stop();
      status.textContent = done;
      chime();
    }
    display();
  }
  const status = add("span");
  status.setAttribute("role", "status");
  toggle.onclick = () => {
    status.textContent = "";
    if (interval) {
      stop();
      tick();
      return;
    }
    // Unlock audio during the user gesture. The visual alert works without audio.
    try {
      audio ??= new AudioContext();
      audio.resume().catch(() => {});
    } catch {
      audio = null;
    }
    deadline = Date.now() + (remaining || duration);
    interval = setInterval(tick, 100);
    tick();
  };
  clear.onclick = restart;
  display();
  const label = add("label");
  const keep = add("input", "", label);
  keep.type = "checkbox";
  keep.checked = true;
  const caption = add("span", awake, label);
  let lock,
    pending = false;
  async function sync() {
    if (!dialog.open || !keep.checked || document.hidden) {
      lock?.release();
      lock = null;
      return;
    }
    if (lock || pending) return;
    pending = true;
    try {
      const acquired = await navigator.wakeLock.request("screen");
      if (!dialog.open || !keep.checked || document.hidden) await acquired.release();
      else {
        lock = acquired;
        lock.onrelease = () => {
          if (lock === acquired) {
            lock = null;
            if (!document.hidden) failed();
          }
        };
      }
    } catch {
      if (!document.hidden) failed();
    } finally {
      pending = false;
    }
  }
  function failed() {
    keep.checked = false;
    caption.textContent = awake + " · " + unavailable;
  }
  keep.onchange = () => {
    caption.textContent = awake;
    sync();
  };
  dialog.onclose = () => {
    stop();
    audio?.close();
    document.removeEventListener("visibilitychange", sync);
    sync();
    dialog.remove();
  };
  dialog.showModal();
  document.addEventListener("visibilitychange", sync);
  sync();
}
