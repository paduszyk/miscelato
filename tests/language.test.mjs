import assert from "node:assert/strict";
import test from "node:test";
import {
  labels,
  preferredLanguage,
  rememberLanguage,
  selectionLabel,
} from "../public/assets/language.js";
import filters from "../public/data/filters.json" with { type: "json" };

test("selectionLabel lists active options in the current language and clears on reset", () => {
  const selected = new Set(["gin", "vodka"]);
  assert.equal(selectionLabel(filters.bases, selected, "pl"), "Gin, Wódka");
  assert.equal(selectionLabel(filters.bases, selected, "en"), "Gin, Vodka");
  selected.add("whiskey");
  assert.equal(selectionLabel(filters.bases, selected, "it"), "Gin, Vodka, Whisky");
  selected.clear();
  assert.equal(selectionLabel(filters.bases, selected, "en"), "");
});

test("preferredLanguage defaults to Polish for missing or unknown choices", () => {
  for (const value of [null, "", "de"]) {
    assert.equal(preferredLanguage({ localStorage: { getItem: () => value } }), "pl");
  }
});

test("rememberLanguage saves each language for the next visit", () => {
  const values = new Map();
  const browser = {
    localStorage: {
      getItem: key => values.get(key),
      setItem: (key, value) => values.set(key, value),
    },
  };
  for (const language of ["en", "it", "pl"]) {
    rememberLanguage(browser, language);
    assert.equal(preferredLanguage(browser), language);
  }
});

test("blocked storage allows switching and defaults to Polish on reload", () => {
  const browser = {
    get localStorage() {
      throw new Error("Storage blocked");
    },
  };
  rememberLanguage(browser, "en");
  assert.equal(preferredLanguage(browser), "pl");
});

test("all languages supply the same interface labels", () => {
  for (const text of Object.values(labels)) {
    assert.deepEqual(Object.keys(text).sort(), Object.keys(labels.pl).sort());
    for (const value of Object.values(text)) assert.ok(value.trim());
  }
});

test("cookie explanations quote the remember me option title", () => {
  for (const [language, title] of [
    ["pl", "Zapamiętaj mnie"],
    ["en", "Remember me"],
    ["it", "Ricordami"],
  ]) {
    assert.equal(labels[language].ageRemember, title);
    assert.match(labels[language].cookieInfo, /180/);
    assert.ok(labels[language].storageInfo.trim());
    assert.match(labels[language].clearDataInfo, /JSON/);
    assert.ok(
      labels[language].cookieInfo.includes(language === "pl" ? `„${title}”` : `“${title}”`),
    );
  }
});

test("each footer warning caption has two nonempty lines", () => {
  assert.equal(labels.pl.pregnancyWarning, "Jesteś w ciąży?\nNie pij!");
  assert.equal(labels.en.adultsOnly, "Under 18?\nDon’t drink!");
  assert.equal(labels.en.drivingWarning, "Driving?\nDon’t drink!");
  for (const text of Object.values(labels)) {
    for (const caption of [text.adultsOnly, text.pregnancyWarning, text.drivingWarning]) {
      assert.match(caption, /^.+\n.+!$/);
    }
  }
});
