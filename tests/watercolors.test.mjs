import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { watercolorPath } from "../public/assets/catalogue.js";
import cola from "../public/data/cola.json" with { type: "json" };
import tropical from "../public/data/tropical.json" with { type: "json" };
import coffee from "../public/data/coffee.json" with { type: "json" };
import mocktails from "../public/data/mocktails.json" with { type: "json" };
import italian from "../public/data/recipes.it.json" with { type: "json" };
import polish from "../public/data/recipes.pl.json" with { type: "json" };
import english from "../public/data/recipes.en.json" with { type: "json" };
import guidesPL from "../public/data/guides.pl.json" with { type: "json" };
import guidesEN from "../public/data/guides.en.json" with { type: "json" };
import guidesIT from "../public/data/guides.it.json" with { type: "json" };

const site = new URL("../public/", import.meta.url);
const coffeeDirectory = new URL("artwork/coffee/", site);
const directory = new URL("artwork/cocktails/", site);
const guidesDirectory = new URL("artwork/guides/", site);

test("all three catalogues reference exactly the published watercolors", () => {
  const files = readdirSync(directory).sort();
  assert.equal(files.length, 32);
  for (const [language, originals] of Object.entries({ pl: polish, en: english, it: italian })) {
    const recipes = originals.concat(mocktails[language]);
    for (const recipe of mocktails[language]) {
      const source = mocktails.en.find(entry => entry.number === recipe.number);
      assert.equal(recipe.image, source.image);
      assert.equal(recipes.filter(entry => entry.image === recipe.image).length, 1);
    }
    const referenced = new Set();
    for (const recipe of recipes) {
      const file = `${recipe.image}.webp`;
      assert.equal(watercolorPath(recipe), `./artwork/cocktails/${file}`);
      referenced.add(file);
    }
    assert.deepEqual([...referenced].sort(), files);
  }
});

test("all three guides reference exactly the 24 published guide watercolors", () => {
  const files = readdirSync(guidesDirectory).sort();
  assert.equal(files.length, 24);
  for (const guides of [guidesPL, guidesEN, guidesIT]) {
    const referenced = [];
    for (const section of Object.values(guides)) {
      for (const item of [section, ...Object.values(section.entries)]) {
        if (item.image) referenced.push(`${item.image}.webp`);
      }
    }
    assert.deepEqual(referenced.sort(), files);
  }
});

test("cocktail and guide watercolors are square lossless WebP files", () => {
  for (const folder of [directory, guidesDirectory]) {
    for (const file of readdirSync(folder)) {
      const bytes = readFileSync(new URL(file, folder));
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF", file);
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP", file);
      assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, file);
      assert.equal(bytes.toString("ascii", 12, 16), "VP8L", file);
      assert.equal(bytes[20], 0x2f, file);
      // VP8L stores width and height minus one in consecutive 14-bit fields.
      const size = bytes.readUInt32LE(21);
      const width = (size & 0x3fff) + 1;
      const height = ((size >>> 14) & 0x3fff) + 1;
      assert.equal(width, height, file);
    }
  }
});

test("each coffee drink has its own matching square RGBA PNG in both languages", () => {
  const files = readdirSync(coffeeDirectory).sort();
  assert.equal(files.length, 4);
  for (const recipes of [coffee.pl, coffee.en]) {
    const paths = recipes.map(watercolorPath);
    assert.deepEqual(
      paths.sort(),
      files.map(file => `./artwork/coffee/${file}`),
    );
    for (const recipe of recipes) {
      const pair = coffee.en.find(entry => entry.number === recipe.number);
      assert.equal(recipe.image, pair.image);
      const bytes = readFileSync(new URL(watercolorPath(recipe), site));
      assert.equal(bytes.toString("ascii", 1, 4), "PNG");
      assert.equal(bytes[25], 6, "Expected RGBA");
      assert.equal(bytes.readUInt32BE(16), bytes.readUInt32BE(20), recipe.image);
    }
  }
});

test("all cola recipes share one square RGBA watercolor", () => {
  const path = "./artwork/cola.png";
  for (const recipes of [cola.pl, cola.en, cola.it]) {
    for (const recipe of recipes) assert.equal(watercolorPath(recipe), path);
  }
  const bytes = readFileSync(new URL(path, site));
  assert.equal(bytes.toString("ascii", 1, 4), "PNG");
  assert.equal(bytes[25], 6);
  assert.equal(bytes.readUInt32BE(16), bytes.readUInt32BE(20));
});

test("each tropical recipe has a matching square watercolor in all languages", () => {
  for (const recipes of Object.values(tropical)) {
    assert.equal(new Set(recipes.map(watercolorPath)).size, 8);
    for (const recipe of recipes) {
      const path = watercolorPath(recipe);
      assert.equal(
        path,
        `./artwork/tropical/${recipe.name.toLowerCase().replaceAll(" ", "-")}.png`,
      );
      const bytes = readFileSync(new URL(path, site));
      assert.equal(bytes.toString("ascii", 1, 4), "PNG");
      assert.equal(bytes[25], 6);
      assert.equal(bytes.readUInt32BE(16), bytes.readUInt32BE(20));
    }
  }
});
