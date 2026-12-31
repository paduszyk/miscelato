import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createPreview } from "../scripts/preview.mjs";
import guides from "../public/data/guides.en.json" with { type: "json" };

test("the wide catalogue keeps empty columns when filtering to one favorite", () => {
  const css = readFileSync(new URL("../public/assets/style.css", import.meta.url), "utf8");
  assert.match(css, /#catalogue\s*\{[^}]*grid-template-columns: repeat\(auto-fill,/);
});

test("recipe thumbnails keep their compact layout when expanded", () => {
  const css = readFileSync(new URL("../public/assets/style.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /details\[open\] (?:h3,\s*|\.watercolor\s*\{)/);
  for (const width of ["4rem", "3.1rem", "2.6rem"]) {
    assert.match(css, new RegExp(`#catalogue h3 \\.watercolor\\s*\\{\\s*width: ${width};`));
  }
  assert.equal((css.match(/#catalogue h3:has\(\.watercolor\)\s*\{/g) || []).length, 3);
  assert.doesNotMatch(css, /#catalogue details:not\(\[open\]\)/);
});

test("recipe serving controls use the same positions when expanded", () => {
  const css = readFileSync(new URL("../public/assets/style.css", import.meta.url), "utf8");
  assert.match(css, /details\s*\{[^}]*grid-area: 1 \/ 1 \/ 3;\s*grid-template-rows: subgrid;/);
  assert.match(css, /#catalogue \.servings\s*\{\s*grid-area: 1 \/ 1;\s*place-self: center end;/);
  assert.doesNotMatch(css, /details\[open\]\s*\+\s*\.servings/);
  assert.match(css, /#catalogue \.favorite\s*\{\s*grid-area: 1 \/ 1;\s*place-self: center end;/);
});

test("local preview serves the catalogue under its project path", async t => {
  const server = createPreview();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  const page = await fetch(origin);
  assert.equal(page.url, origin + "/miscelato/");
  const html = await page.text();
  assert.match(html, /<a href="#top">(?:(?!<\/a>).)*<h1>Miscelato<\/h1>\s*<\/a>/s);
  assert.match(html, /<filter id="garnish-paper"/);
  assert.ok(html.includes('rel="icon" type="image/svg+xml" href="./assets/favicon.svg"'));
  assert.deepEqual(
    Array.from(
      html.matchAll(
        /<button\s+lang="(\w+)"\s+aria-label="([^"]+)"\s+title="\2"[^>]*>\s*(\S+)\s*<\/button>/g,
      ),
      match => match.slice(1),
    ),
    [
      ["pl", "Polski", "🇵🇱"],
      ["en", "English", "🇬🇧"],
      ["it", "Italiano", "🇮🇹"],
    ],
  );
  const footer = html.match(/<footer>(.*?)<\/footer>/s)[1];
  assert.match(
    html,
    /<nav[^>]*>[^]*?<a id="nav-help" href="\.\/manual\.html" target="_blank" rel="noopener">[^]*?<\/nav>/,
  );
  assert.match(html, /<div id="brand">\s*<a href="#top">\s*<svg\s+id="miscelato-logo"/s);
  assert.match(
    footer,
    /class="alcohol-warning".*class="footer-brand".*class="footer-actions".*class="repository"/s,
  );
  const footerBrand = footer.match(/<a class="footer-brand" href="#top">(.*?)<\/a>/s)[1];
  assert.match(footerBrand, /<svg [^>]*height="1em"[^>]*>\s+<use href="#miscelato-logo"/);
  assert.match(footerBrand, /<p class="footer-name">Miscelato<\/p>/);
  const warning = footer.match(
    /<div\s+class="alcohol-warning"\s+role="img"\s+aria-label="Nie pij alkoholu[^"]+"\s*>(.*?)<\/div>/s,
  )[1];
  assert.equal(warning.match(/<svg [^>]*aria-hidden="true"/g).length, 3);
  assert.doesNotMatch(html, /Wariant klasycznego koktajlu/);
  assert.equal(warning.match(/<\/svg>\s*<span>[^<]+<\/span>/g).length, 3);
  assert.match(footer, /<small>© 2026 Kamil Paduszyński<\/small>/);
  assert.equal(footer.match(/class="repository"/g).length, 1);
  assert.doesNotMatch(footer, /recipe-total|artwork-credit/);
  assert.match(
    html,
    /<dialog id="basket-panel"[^>]*>[^]*?class="manual-link"[^>]*>\s*<svg[^>]*>\s*<use href="#manual-book"/,
  );
  const actions = footer.match(/<div class="footer-actions">(.*?)<\/div>/s)[1];
  assert.equal(actions.match(/<a\s/g).length, 5);
  assert.match(
    actions,
    /class="footer-help" href="\.\/manual\.html" target="_blank" rel="noopener">\s*<svg[^>]*>\s*<use href="#help-symbol"/,
  );
  assert.match(actions, /class="manual-link" href="\.\/manual\.html"[^>]*>\s*<svg/);
  assert.doesNotMatch(footer, /id="contribute"/);
  assert.deepEqual(
    Array.from(
      footer.matchAll(
        /<a\s+id="([^"]+)"\s+href="https:\/\/github\.com\/paduszyk\/miscelato\/issues\/new\?template=([^"]+)"\s*>\s*<svg[^>]*aria-hidden="true"/g,
      ),
      match => match.slice(1),
    ),
    [
      ["suggest", "new-drink.md"],
      ["bug-report", "bug-report.md"],
      ["feature-request", "feature-request.md"],
    ],
  );
  assert.match(
    footer,
    /<a href="https:\/\/github\.com\/paduszyk\/miscelato">\s*<svg[^>]*aria-hidden="true".*?<\/svg>\s*paduszyk\/miscelato\s*<\/a>\s*<!-- deployed-commit -->/s,
  );
  assert.match(html, /id="quiz-toggle"\s+aria-haspopup="dialog"\s+aria-controls="quiz"/);
  assert.match(
    html,
    /<dialog id="quiz" aria-labelledby="quiz-title"[^>]*>\s*<form method="dialog">/,
  );
  const css = await (await fetch(page.url + "assets/style.css")).text();
  assert.match(css, /\.choices\s*\{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /#catalogue li:has\(\.servings\) summary\s*\{\s*margin-right:\s*9\.5rem;/);
  assert.doesNotMatch(css, /#catalogue \.servings[^{}]*:disabled[^{}]*\{[^}]*display: none/);
  assert.doesNotMatch(css, /#catalogue li:has\(\.servings button:first-child:disabled\) summary/);
  assert.match(
    css,
    /:where\(#catalogue\) h3 > span:last-child\s*\{\s*min-width:\s*0;\s*padding-inline-end:\s*0\.5rem;/,
  );
  assert.match(
    css,
    /\.choices button:focus-visible\s*\{\s*color: white;\s*background: var\(--wine\);/,
  );
  assert.match(
    css,
    /@media \(hover: hover\)\s*\{\s*\.choices button:hover\s*\{\s*color: white;\s*background: var\(--wine\);/,
  );
  assert.equal((css.match(/\.choices button:hover\b/g) || []).length, 1);
  assert.doesNotMatch(css, /\.footer-name\s*\{[^}]*display:\s*none/);
  const selectors = css.match(/([^{}]+)\{\s*filter: url\(#garnish-paper\)/);
  assert.ok(selectors, "Missing garnish transparency rule");
  const keys = Array.from(selectors[1].matchAll(/\/([\w-]+)\.webp/g), match => match[1]);
  assert.deepEqual(
    keys.sort(),
    Object.values(guides.Garnishes.entries)
      .map(item => item.image)
      .sort(),
  );

  for (const [file, type] of [
    ["assets/favicon.svg", "image/svg+xml"],
    ["assets/app.js", "text/javascript"],
    ["manual.html", "text/html"],
    ["assets/manual.js", "text/javascript"],
    ["assets/quiz.js", "text/javascript"],
    ["assets/restart.svg", "image/svg+xml"],
    ["data/quiz.pl.json", "application/json"],
    ["data/quiz.en.json", "application/json"],
    ["data/quiz.it.json", "application/json"],
    ["assets/style.css", "text/css"],
    ["data/recipes.pl.json", "application/json"],
    ["data/recipes.en.json", "application/json"],
    ["data/recipes.it.json", "application/json"],
    ["artwork/coffee/coffee-old-fashioned.png", "image/png"],
    ["data/cola.json", "application/json"],
    ["artwork/cola.png", "image/png"],
    ["data/coffee.json", "application/json"],
    ["data/filters.json", "application/json"],
    ["data/guides.pl.json", "application/json"],
    ["data/guides.en.json", "application/json"],
    ["data/guides.it.json", "application/json"],
    ["artwork/cocktails/enzoni.webp", "image/webp"],
    ["artwork/guides/spirits.webp", "image/webp"],
    ["artwork/guides/jigger.webp", "image/webp"],
  ]) {
    const response = await fetch(page.url + file);
    assert.equal(response.status, 200, file);
    assert.ok(response.headers.get("content-type").startsWith(type), file);
    assert.ok((await response.arrayBuffer()).byteLength > 0, file);
  }

  for (const path of ["/package.json", "/miscelato/.git/config", "/miscelato/assets/"]) {
    assert.equal((await fetch(origin + path)).status, 404, path);
  }
  assert.equal((await fetch(page.url, { method: "POST" })).status, 405);
});

test("return links limit hover feedback to hover-capable pointers", () => {
  const css = readFileSync(new URL("../public/assets/style.css", import.meta.url), "utf8");
  assert.match(css, /@media \(hover: hover\)\s*\{\s*#catalogue-notes a:hover,\s*#float-top:hover/);
  assert.doesNotMatch(css, /#catalogue-notes a:is\(:hover|#float-top:not\(\[hidden\]\)/);
});

test("help topics have stable, unique links across languages", () => {
  const html = readFileSync(new URL("../public/manual.html", import.meta.url), "utf8");
  for (const language of ["pl", "en", "it"]) {
    const article = html.split(`<article lang="${language}">`)[1].split("</article>")[0];
    const topics = [...article.matchAll(/data-topic="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(topics, [
      "getting-started",
      "navigation",
      "search",
      "filters",
      "favorites",
      "recipes",
      "bartender",
      "timer",
      "discovery-help",
      "quiz-help",
      "bar-guide",
      "shopping-list",
      "order",
      "party",
      "changes",
      "shopping",
      "restore",
      "start-over",
      "privacy",
      "delete-data",
      "troubleshooting",
      "missing-orders",
      "file-errors",
      "screen-timeout",
      "faq",
    ]);
  }
});

test("contextual help links have localized labels and matching topics", async () => {
  const { topicLink } = await import("../public/assets/help.js");
  const html = readFileSync(new URL("../public/manual.html", import.meta.url), "utf8");
  for (const language of ["pl", "en", "it"]) {
    const article = html.split(`<article lang="${language}">`)[1].split("</article>")[0];
    for (const topic of [
      "filters",
      "recipes",
      "bartender",
      "quiz-help",
      "bar-guide",
      "party",
      "restore",
    ]) {
      const link = topicLink(topic, language, {});
      assert.ok(link.textContent.trim());
      assert.equal(link.href, `./manual.html?lang=${language}#${topic}`);
      assert.ok(article.includes(`data-topic="${topic}"`));
    }
  }
});

test("the help title and search landmark are inside the main content", () => {
  const html = readFileSync(new URL("../public/manual.html", import.meta.url), "utf8");
  const main = html.split("<main>")[1].split("</main>")[0];
  assert.match(main, /<h1 id="help-title">/);
  assert.match(main, /<div id="help-search" role="search" hidden>/);
  assert.match(main, /aria-controls="help-results"/);
  assert.match(main, /<ul id="help-results">/);
});
