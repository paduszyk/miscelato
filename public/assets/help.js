import { labels } from "./language.js";

export function topicLink(topic, language, link = document.createElement("a")) {
  link.className = "topic-link";
  link.href = `./manual.html?lang=${language}#${topic}`;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = labels[language][`help-${topic}`];
  return link;
}
