import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { watercolorPath } from "../docs/assets/catalogue.js";
import polish from "../docs/data/recipes.pl.json" with { type: "json" };
import english from "../docs/data/recipes.en.json" with { type: "json" };

const site = new URL("../docs/", import.meta.url);
const directory = new URL("artwork/cocktails/", site);

test("both catalogues reference exactly the published watercolors", () => {
  const files = readdirSync(directory).sort();
  assert.equal(files.length, 25);
  for (const recipes of [polish, english]) {
    const referenced = new Set();
    for (const recipe of recipes) {
      const file = `${recipe.image}.webp`;
      assert.equal(watercolorPath(recipe), `./artwork/cocktails/${file}`);
      referenced.add(file);
    }
    assert.deepEqual([...referenced].sort(), files);
  }
});

test("each watercolor has a WebP header and the declared file size", () => {
  for (const file of readdirSync(directory)) {
    const bytes = readFileSync(new URL(file, directory));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF", file);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", file);
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, file);
  }
});
