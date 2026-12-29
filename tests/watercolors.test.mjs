import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { watercolorPath } from "../docs/assets/catalogue.js";
import polish from "../docs/data/recipes.pl.json" with { type: "json" };
import english from "../docs/data/recipes.en.json" with { type: "json" };
import guidesPL from "../docs/data/guides.pl.json" with { type: "json" };
import guidesEN from "../docs/data/guides.en.json" with { type: "json" };

const site = new URL("../docs/", import.meta.url);
const directory = new URL("artwork/cocktails/", site);
const guidesDirectory = new URL("artwork/guides/", site);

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

test("both guides reference exactly the 18 published guide watercolors", () => {
  const files = readdirSync(guidesDirectory).sort();
  assert.equal(files.length, 18);
  for (const guides of [guidesPL, guidesEN]) {
    const referenced = [];
    for (const section of Object.values(guides)) {
      for (const item of [section, ...Object.values(section.entries)]) {
        if (item.image) referenced.push(`${item.image}.webp`);
      }
    }
    assert.deepEqual(referenced.sort(), files);
  }
});

test("each watercolor has a WebP header and the declared file size", () => {
  for (const folder of [directory, guidesDirectory]) {
    for (const file of readdirSync(folder)) {
      const bytes = readFileSync(new URL(file, folder));
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF", file);
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP", file);
      assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, file);
    }
  }
});
