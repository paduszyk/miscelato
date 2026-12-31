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
}

const wide = window.matchMedia("(min-width: 56rem)");
contents.open = wide.matches;
contents.hidden = false;
wide.addEventListener("change", () => {
  contents.open = wide.matches;
});
list.addEventListener("click", event => {
  if (!wide.matches && event.target.closest("a")) contents.open = false;
});

function syncTopic() {
  const topic = document.getElementById(location.hash.slice(1));
  const hash = topic?.hasAttribute("data-topic") ? location.hash : "";
  for (const link of document.querySelectorAll("header a[lang]")) link.hash = hash;
  for (const link of list.querySelectorAll("a")) {
    if (link.hash === hash) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

window.addEventListener("hashchange", syncTopic);
syncTopic();
document.getElementById(location.hash.slice(1))?.scrollIntoView();
