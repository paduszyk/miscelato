import assert from "node:assert/strict";
import test from "node:test";
import polish from "../public/data/recipes.pl.json" with { type: "json" };
import english from "../public/data/recipes.en.json" with { type: "json" };
import italian from "../public/data/recipes.it.json" with { type: "json" };
import coffee from "../public/data/coffee.json" with { type: "json" };
import cola from "../public/data/cola.json" with { type: "json" };

// Audit the display text only. A matching prefix cannot establish ingredient identity.
function audit(language, original) {
  const profiles = new Map();
  const exceptions = [];
  let total = 0;
  for (const { number, ingredients } of [...original, ...coffee[language], ...cola[language]]) {
    assert.ok(!profiles.has(number), `Duplicate ${language} #${number}`);
    const separator = number >= 51 && number <= 55 ? "," : "·";
    const prefixes = ingredients.split(separator).map(part => {
      const text = part.trim();
      assert.ok(text && !/[·,]/.test(text), `${language} #${number}: ${text}`);
      const prefix = text.match(/^\d*[½⅓⅔]|^\d+/u)?.[0];
      if (!prefix) exceptions.push(number);
      return prefix;
    });
    total += prefixes.length;
    profiles.set(number, prefixes);
  }
  assert.equal(profiles.size, 63);
  assert.equal(total, 243);
  assert.deepEqual(
    exceptions.sort((a, b) => a - b),
    [53, 54, 61, 63],
  );
  return profiles;
}

test("shopping audit covers the same recipe numbers and quantity prefixes in each language", () => {
  const reference = audit("en", english);
  assert.deepEqual(audit("pl", polish), reference);
  assert.deepEqual(audit("it", italian), reference);
});
