import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { artworkBounds, artworkLayout } from "../public/assets/artwork.js";
import { watercolorPath } from "../public/assets/catalogue.js";
import coffee from "../public/data/coffee.json" with { type: "json" };
import polish from "../public/data/recipes.pl.json" with { type: "json" };
import english from "../public/data/recipes.en.json" with { type: "json" };
import guidesPL from "../public/data/guides.pl.json" with { type: "json" };
import guidesEN from "../public/data/guides.en.json" with { type: "json" };

const site = new URL("../public/", import.meta.url);
const coffeeDirectory = new URL("artwork/coffee/", site);
const directory = new URL("artwork/cocktails/", site);
const guidesDirectory = new URL("artwork/guides/", site);

test("every watercolor is centered with clearance on all four sides", () => {
  const keys = [directory, guidesDirectory, coffeeDirectory].flatMap(folder =>
    readdirSync(folder).map(file => file.replace(/\.(webp|png)$/, "")),
  );
  assert.deepEqual(Object.keys(artworkBounds).sort(), keys.sort());
  for (const key of keys) {
    const [width, height, left, top, right, bottom] = artworkBounds[key];
    assert.ok(0 <= left && left < right && right <= width, key);
    assert.ok(0 <= top && top < bottom && bottom <= height, key);
    const { scale, x, y } = artworkLayout(key);
    const unit = scale / Math.max(width, height);
    const margins = [
      0.5 + x + (left - width / 2) * unit,
      0.5 - x - (right - width / 2) * unit,
      0.5 + y + (top - height / 2) * unit,
      0.5 - y - (bottom - height / 2) * unit,
    ];
    assert.ok(Math.abs(margins[0] - margins[1]) < 1e-8, key);
    assert.ok(Math.abs(margins[2] - margins[3]) < 1e-8, key);
    assert.ok(Math.abs(Math.min(...margins) - 0.07) < 1e-8, key);
  }
});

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

test("each original watercolor has a WebP header and the declared file size", () => {
  for (const folder of [directory, guidesDirectory]) {
    for (const file of readdirSync(folder)) {
      const bytes = readFileSync(new URL(file, folder));
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF", file);
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP", file);
      assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, file);
    }
  }
});

test("each coffee drink has its own matching transparent PNG in both languages", () => {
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
      assert.deepEqual(
        [bytes.readUInt32BE(16), bytes.readUInt32BE(20)],
        artworkBounds[recipe.image].slice(0, 2),
      );
    }
  }
});
