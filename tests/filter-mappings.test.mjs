import assert from "node:assert/strict";
import test from "node:test";
import filters from "../public/data/filters.json" with { type: "json" };
import polish from "../public/data/recipes.pl.json" with { type: "json" };
import english from "../public/data/recipes.en.json" with { type: "json" };
import italian from "../public/data/recipes.it.json" with { type: "json" };

import cola from "../public/data/cola.json" with { type: "json" };
import mocktails from "../public/data/mocktails.json" with { type: "json" };
import tropical from "../public/data/tropical.json" with { type: "json" };
import vodka from "../public/data/vodka.json" with { type: "json" };
import coffee from "../public/data/coffee.json" with { type: "json" };
import { filterRecipes, alcoholSeal, withFlavorDescriptions } from "../public/assets/catalogue.js";

const options = {
  bases: [
    "gin",
    "vodka",
    "tequila",
    "rum",
    "whiskey",
    "cognac",
    "pisco",
    "prosecco",
    "aperitivo",
    "liqueur",
    "alcoholFree",
  ],
  flavors: [
    "sweet",
    "sour",
    "bitter",
    "fruity",
    "citrus",
    "herbal",
    "floral",
    "tropical",
    "refreshing",
    "cola",
    "coffee",
    "dry",
  ],
};

test("filter mappings cover exactly the recipe numbers in all catalogues", () => {
  const mapped = new Set(Object.keys(filters.recipes));
  for (const recipes of [
    polish.concat(coffee.pl, cola.pl, tropical.pl, mocktails.pl, vodka.pl),
    english.concat(coffee.en, cola.en, tropical.en, mocktails.en, vodka.en),
    italian.concat(coffee.it, cola.it, tropical.it, mocktails.it, vodka.it),
  ]) {
    assert.equal(recipes.length, mapped.size);
    assert.deepEqual(mapped, new Set(recipes.map(recipe => String(recipe.number))));
  }
});

for (const [group, keys] of Object.entries(options)) {
  test(`${group} have localized labels for the control and every option`, () => {
    assert.deepEqual(new Set(Object.keys(filters[group])), new Set(keys));
    const labels = { [group]: filters.labels[group], ...filters[group] };
    for (const [key, label] of Object.entries(labels)) {
      for (const language of ["pl", "en", "it"]) {
        const message = `Missing ${language} label for ${key}`;
        assert.equal(typeof label?.[language], "string", message);
        assert.ok(label[language].trim(), message);
      }
    }
  });

  test(`${group} use all approved keys without unknown or repeated tags`, () => {
    const used = new Set();
    for (const [number, mapping] of Object.entries(filters.recipes)) {
      const tags = mapping[group];
      const label = `Recipe #${number} ${group}`;
      assert.ok(Array.isArray(tags), `${label} must be an array`);
      assert.equal(new Set(tags).size, tags.length, `${label} contains duplicates`);
      for (const tag of tags) {
        assert.ok(keys.includes(tag), `${label} contains unknown tag ${tag}`);
        used.add(tag);
      }
    }
    assert.deepEqual(used, new Set(keys));
  });
}

test("every recipe has a base and only documented exceptions lack flavors", () => {
  const untagged = new Set();
  for (const [number, { bases, flavors }] of Object.entries(filters.recipes)) {
    assert.ok(bases.length, `Recipe #${number} has no alcohol base`);
    if (!flavors.length) untagged.add(Number(number));
  }
  assert.deepEqual(untagged, new Set([12, 19, 32, 36, 39]));
});

test("Enzoni retains both bases and both parts of its bittersweet flavor", () => {
  const enzoni = filters.recipes[1];
  assert.deepEqual(new Set(enzoni.bases), new Set(["gin", "aperitivo"]));
  assert.deepEqual(new Set(enzoni.flavors), new Set(["sweet", "bitter"]));
});

test("coffee and whiskey select the same three drinks in all languages", () => {
  for (const [language, originals] of [
    ["pl", polish],
    ["en", english],
    ["it", italian],
  ]) {
    const recipes = originals.concat(
      coffee[language],
      cola[language],
      tropical[language],
      mocktails[language],
      vodka[language],
    );
    assert.equal(new Set(recipes.map(recipe => recipe.number)).size, 78);
    const matches = bases =>
      filterRecipes(recipes, filters.recipes, "", new Set(bases), new Set(["coffee"]));
    assert.deepEqual(
      matches([]).map(recipe => recipe.number),
      [56, 57, 58, 59],
    );
    assert.deepEqual(
      matches(["whiskey"]).map(recipe => recipe.number),
      [56, 57, 59],
    );
    for (const recipe of matches([])) {
      assert.ok(recipe.name && recipe.ingredients && recipe.method && recipe.taste);
    }
  }
});

test("cola combines with tequila and whiskey in all three languages", () => {
  for (const recipes of [cola.pl, cola.en, cola.it]) {
    const matches = bases =>
      filterRecipes(recipes, filters.recipes, "cola", new Set(bases), new Set(["cola"])).map(
        recipe => recipe.number,
      );
    assert.deepEqual(matches([]), [60, 61, 62, 63]);
    assert.deepEqual(matches(["tequila"]), [61, 63]);
    assert.deepEqual(matches(["whiskey"]), [62]);
    for (const recipe of recipes) {
      const source = cola.en.find(entry => entry.number === recipe.number);
      assert.equal(recipe.name, source.name);
      assert.deepEqual(recipe.ingredients.match(/\d+ ml/g), source.ingredients.match(/\d+ ml/g));
      assert.ok(recipe.method && typeof recipe.garnish === "string" && recipe.taste);
    }
  }
});

test("tropical recipes preserve measures and identify alcohol-free drinks in every language", () => {
  for (const recipes of Object.values(tropical)) {
    const matches = filterRecipes(
      recipes,
      filters.recipes,
      "",
      new Set(["alcoholFree"]),
      new Set(["tropical"]),
    );
    assert.deepEqual(
      matches.map(recipe => recipe.number),
      [68, 69, 70],
    );
    for (const recipe of recipes) {
      const source = tropical.en.find(entry => entry.number === recipe.number);
      assert.equal(recipe.name, source.name);
      assert.deepEqual(
        recipe.ingredients.match(/\d+(?: ml)?/g),
        source.ingredients.match(/\d+(?: ml)?/g),
      );
      assert.ok(recipe.category && recipe.method && recipe.taste);
    }
  }
});

test("the non-alcoholic base selects all ten drinks in each language", () => {
  for (const [language, originals] of Object.entries({ pl: polish, en: english, it: italian })) {
    const recipes = originals.concat(
      coffee[language],
      cola[language],
      tropical[language],
      mocktails[language],
      vodka[language],
    );
    const matches = filterRecipes(
      recipes,
      filters.recipes,
      "",
      new Set(["alcoholFree"]),
      new Set(),
    );
    assert.deepEqual(
      matches.map(recipe => recipe.number),
      [68, 69, 70, 71, 72, 73, 74, 75, 76, 77],
    );
    for (const recipe of matches) {
      assert.doesNotMatch(
        recipe.ingredients + " " + recipe.method,
        /\b(prosecco|gin(u)?|rum(u)?|malibu|aperitivo)\b/i,
      );
    }
  }
});

test("every recipe has a localized flavor description without overwriting supplied text", () => {
  for (const [language, originals] of Object.entries({ pl: polish, en: english, it: italian })) {
    const recipes = originals.concat(
      coffee[language],
      cola[language],
      tropical[language],
      mocktails[language],
      vodka[language],
    );
    const localized = withFlavorDescriptions(recipes, filters, language);
    for (const [index, recipe] of localized.entries()) {
      assert.ok(recipe.taste.trim(), language + " #" + recipe.number);
      if (recipes[index].taste) assert.equal(recipe.taste, recipes[index].taste);
    }
    const expected = { pl: "ziołowy, kwaśny", en: "herbal, sour", it: "erbaceo, aspro" };
    for (const number of [73]) {
      assert.equal(localized.find(recipe => recipe.number === number).taste, expected[language]);
      assert.equal(recipes.find(recipe => recipe.number === number).taste, "");
    }
  }
});

test("Tropical Ginger Fizz gets a localized non-numeric alcohol-free seal", () => {
  for (const label of Object.values(filters.bases.alcoholFree)) {
    assert.deepEqual(alcoholSeal(filters.recipes[68], label), {
      src: "./assets/alcohol-free.svg",
      alt: label,
    });
    assert.equal(alcoholSeal(filters.recipes[69], label).alt, "0.0%");
    assert.equal(alcoholSeal({ zeroAlcohol: true, bases: ["alcoholFree", "gin"] }, label), null);
    assert.equal(alcoholSeal({ zeroAlcohol: "false", bases: ["alcoholFree"] }, label).alt, label);
  }
});

test("Pornstar Martini is listed in every language and found by its bases", () => {
  for (const [language, originals] of Object.entries({ pl: polish, en: english, it: italian })) {
    const recipes = originals.concat(
      coffee[language],
      cola[language],
      tropical[language],
      mocktails[language],
      vodka[language],
    );
    const matches = filterRecipes(
      recipes,
      filters.recipes,
      "pornstar",
      new Set(["vodka", "prosecco"]),
      new Set(["tropical"]),
    );
    assert.deepEqual(
      matches.map(recipe => recipe.number),
      [78],
    );
  }
});
