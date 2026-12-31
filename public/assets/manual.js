import { labels, preferredLanguage } from "./language.js";

const requested = new URLSearchParams(location.search).get("lang");
const language = ["pl", "en", "it"].includes(requested) ? requested : preferredLanguage(window);
document.documentElement.lang = language;
document.title = "Miscelato — " + labels[language].manual;
document.querySelector("header div").setAttribute("aria-label", labels[language].language);
document.querySelector(`header a[lang="${language}"]`).setAttribute("aria-current", "page");
document.querySelector("#return-menu").textContent = labels[language].backToMenu;
for (const article of document.querySelectorAll("article"))
  article.hidden = article.lang !== language;
