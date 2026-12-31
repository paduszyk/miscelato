import { recipeName } from "./catalogue.js";

import ingredients from "../data/ingredients.json" with { type: "json" };

const liquids = new Set(
  Object.values(ingredients)
    .filter(item => item.unit === "ml")
    .flatMap(item => [item.en, item.pl, item.it].flat()),
);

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
export function measures(source, count) {
  return source.split(/ · |, /).map(line => {
    const match = line.match(/^(\d*[½⅓⅔]|\d+|half|pół|mezzo)( ml| fl oz)? (.+)$/);
    if (!match) return [count > 1 && line.includes(" 1 ") ? count + "×" : "", line];
    const [, amount, unit, name] = match;
    const fraction = { "½": 3, "⅓": 2, "⅔": 4 };
    const total =
      count *
      ((parseInt(amount) || 0) * 6 + (fraction[amount.at(-1)] ?? (/^[a-z]/.test(amount) ? 3 : 0)));
    return [
      (Math.floor(total / 6) || "") +
        ["", "⅙", "⅓", "½", "⅔", "⅚"][total % 6] +
        (unit ?? (liquids.has(name) ? " ml" : "")),
      name,
    ];
  });
}

export function bartenderButton(recipe, text, language) {
  const words = copy[language];
  const button = document.createElement("button");
  button.className = "pour-open";
  button.textContent = words[0];
  button.onclick = () => openBar(recipe, text, words);
  return button;
}

function openBar(
  recipe,
  text,
  [title, servings, shake, start, pause, reset, done, awake, unavailable],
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
  const head = add("header");
  add("h2", recipeName(recipe), head);
  const close = add("button", "×", head);
  close.setAttribute("aria-label", text.close);
  close.onclick = () => dialog.close();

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
    for (const [amount, name] of measures(recipe.ingredients, count)) {
      const row = add("label", "", list);
      add("input", "", row).type = "checkbox";
      add("b", amount, row);
      add("span", name, row);
    }
  }
  render();
  add("small", (recipe.portion ?? text.portion).split(" · ").slice(1).join(" · "));
  add("h3", text.method);
  add("p", recipe.method);
  if (recipe.garnish) {
    add("h3", text.garnish);
    add("p", recipe.garnish);
  }
  const timer = add("div");
  timer.className = "shake";
  if (!/shak|wstrzą|agitare|agita /i.test(recipe.method)) timer.remove();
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
  const toggle = iconButton(start, playPath);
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
    toggle
      .querySelector("path")
      .setAttribute("d", interval ? "M5 4h5v16H5z M14 4h5v16h-5z" : playPath);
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
