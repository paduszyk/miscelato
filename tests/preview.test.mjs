import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createPreview } from "../scripts/preview.mjs";

test("local preview serves the catalogue under its project path", async t => {
  const server = createPreview();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  const page = await fetch(origin);
  assert.equal(page.url, origin + "/miscelato/");
  assert.match(await page.text(), /<h1>Miscelato<\/h1>/);

  for (const [file, type] of [
    ["assets/app.js", "text/javascript"],
    ["assets/quiz.js", "text/javascript"],
    ["data/quiz.pl.json", "application/json"],
    ["data/quiz.en.json", "application/json"],
    ["assets/style.css", "text/css"],
    ["data/recipes.pl.json", "application/json"],
    ["data/recipes.en.json", "application/json"],
    ["data/filters.json", "application/json"],
    ["data/guides.pl.json", "application/json"],
    ["data/guides.en.json", "application/json"],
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
