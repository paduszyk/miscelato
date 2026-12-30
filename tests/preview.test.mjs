import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createPreview } from "../scripts/preview.mjs";
import guides from "../public/data/guides.en.json" with { type: "json" };

test("local preview serves the catalogue under its project path", async t => {
  const server = createPreview();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  const page = await fetch(origin);
  assert.equal(page.url, origin + "/miscelato/");
  const html = await page.text();
  assert.match(html, /<a href="\.\/">(?:(?!<\/a>).)*<h1>Miscelato<\/h1>\s*<\/a>/s);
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
  assert.match(html, /<div id="brand">\s*<a href="\.\/">\s*<svg\s+id="miscelato-logo"/s);
  assert.match(
    footer,
    /class="alcohol-warning".*class="footer-brand".*class="footer-actions".*class="repository"/s,
  );
  const footerBrand = footer.match(/<a class="footer-brand" href="\.\/">(.*?)<\/a>/s)[1];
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
  const css = await (await fetch(page.url + "assets/style.css")).text();
  assert.match(css, /#catalogue li:has\(\.servings\) summary\s*\{\s*margin-right:\s*8rem;/);
  assert.match(css, /#catalogue details:not\(\[open\]\) \.watercolor\s*\{\s*align-self:\s*center;/);
  assert.match(
    css,
    /#catalogue \.servings\s*\{[^}]*top:\s*calc\(0\.5rem \+ var\(--recipe-row-height\) \/ 2\);/,
  );
  assert.match(
    css,
    /#catalogue details\[open\] \+ \.servings\s*\{\s*top:\s*calc\(1rem \+ var\(--recipe-row-height\) \/ 2\);/,
  );
  assert.match(
    css,
    /#catalogue li:has\(details\[open\]\) :is\(h3, \.servings\)\s*\{\s*--recipe-row-height:\s*2\.75rem;/,
  );
  assert.match(
    css,
    /#catalogue h3 > span:last-child\s*\{\s*padding-top:\s*calc\(\(var\(--recipe-row-height\) - 1\.2em\) \/ 2\);/,
  );
  assert.match(
    css,
    /#catalogue h3::after\s*\{\s*align-self:\s*start;\s*margin-top:\s*calc\(\(var\(--recipe-row-height\) - 0\.45rem - 1\.5px\) \/ 2\);/,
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
    ["assets/quiz.js", "text/javascript"],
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
