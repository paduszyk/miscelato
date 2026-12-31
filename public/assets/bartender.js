import { recipeName } from "./catalogue.js";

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
    const [, amount, unit = "", name] = match;
    const fraction = { "½": 3, "⅓": 2, "⅔": 4 };
    const total =
      count *
      ((parseInt(amount) || 0) * 6 + (fraction[amount.at(-1)] ?? (/^[a-z]/.test(amount) ? 3 : 0)));
    return [(Math.floor(total / 6) || "") + ["", "⅙", "⅓", "½", "⅔", "⅚"][total % 6] + unit, name];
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
  add("strong", title, head);
  const close = add("button", "×", head);
  close.setAttribute("aria-label", text.close);
  close.onclick = () => dialog.close();
  add("h2", recipeName(recipe));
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
  const toggle = add("button", start, timer);
  const clear = add("button", reset, timer);
  function display() {
    clock.textContent = shake + " · " + Math.ceil(remaining / 1000) + " s";
    toggle.textContent = interval ? pause : start;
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
    document.removeEventListener("visibilitychange", sync);
    sync();
    dialog.remove();
  };
  dialog.showModal();
  document.addEventListener("visibilitychange", sync);
  sync();
}
