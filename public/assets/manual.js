import { normalizeText } from "./catalogue.js";
import { labels, preferredLanguage } from "./language.js";

const requested = new URLSearchParams(location.search).get("lang");
const language = ["pl", "en", "it"].includes(requested) ? requested : preferredLanguage(window);
document.documentElement.lang = language;
document.title = "Miscelato — " + labels[language].helpCenter;
document.querySelector("header div").setAttribute("aria-label", labels[language].language);
document.querySelector(`header a[lang="${language}"]`).setAttribute("aria-current", "page");
document.querySelector("#return-menu").textContent = labels[language].backToMenu;
for (const article of document.querySelectorAll("article"))
  article.hidden = article.lang !== language;

document.querySelector("#help-title").textContent = labels[language].helpCenter;
const contents = document.querySelector("#contents");
contents.querySelector("summary").textContent = labels[language].contents;
const topics = [];
const list = contents.querySelector("ol");
for (const heading of document.querySelectorAll("article:not([hidden]) [data-topic]")) {
  heading.id = heading.dataset.topic;
  heading.tabIndex = -1;
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = "#" + heading.id;
  link.textContent = heading.textContent;
  item.append(link);
  list.append(item);
  const parts = [heading.textContent, labels[language][`help-${heading.id}`]];
  for (let p = heading.nextElementSibling; p?.matches("p"); p = p.nextElementSibling)
    parts.push(p.textContent);
  topics.push({ link, text: normalizeText(parts.join(" ")) });
}

const search = document.querySelector("#help-search");
const input = search.querySelector("input");
const results = search.querySelector("ul");
const status = search.querySelector('[role="status"]');
input.placeholder = labels[language].helpSearch;
input.setAttribute("aria-label", input.placeholder);
search.hidden = false;
function findTopics() {
  results.replaceChildren();
  status.textContent = "";
  const query = normalizeText(input.value.trim());
  if (!query) return;
  const words = query.split(/\s+/);
  for (const { link, text } of topics) {
    if (!words.every(word => text.includes(word))) continue;
    const row = document.createElement("li");
    const result = link.cloneNode(true);
    result.removeAttribute("aria-current");
    row.append(result);
    results.append(row);
  }
  status.textContent = results.childElementCount
    ? labels[language].contents + " · " + results.childElementCount
    : labels[language].helpEmpty;
}
input.addEventListener("input", findTopics);
input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.isComposing) results.querySelector("a")?.click();
});
findTopics();

const wide = window.matchMedia("(min-width: 56rem)");
contents.open = wide.matches;
contents.hidden = false;
wide.addEventListener("change", () => {
  contents.open = wide.matches;
});
list.addEventListener("click", event => {
  if (!wide.matches && event.target.closest("a")) contents.open = false;
});

// Scroll only the contents panel so a deep link keeps the article in place.
function revealTopic() {
  const active = list.querySelector("[aria-current]");
  if (!contents.open || !active) return;
  const panel = contents.getBoundingClientRect();
  const link = active.getBoundingClientRect();
  const top = contents.querySelector("summary").getBoundingClientRect().bottom;
  if (link.top < top || link.bottom > panel.bottom) contents.scrollTop += link.top - top;
}
contents.addEventListener("toggle", revealTopic);

function syncTopic() {
  const topic = document.getElementById(location.hash.slice(1));
  const hash = topic?.hasAttribute("data-topic") ? location.hash : "";
  for (const link of document.querySelectorAll("header a[lang]")) link.hash = hash;
  for (const link of list.querySelectorAll("a")) {
    if (link.hash === hash) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  revealTopic();
}

window.addEventListener("hashchange", syncTopic);
syncTopic();
document.getElementById(location.hash.slice(1))?.scrollIntoView();
