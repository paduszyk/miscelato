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
  selected.clear();
  assert.equal(selectionLabel(filters.bases, selected, "en"), "");
});

test("preferredLanguage defaults to Polish for missing or unknown choices", () => {
  for (const value of [null, "", "de"]) {
    assert.equal(preferredLanguage({ localStorage: { getItem: () => value } }), "pl");
  }
});

test("rememberLanguage saves either language for the next visit", () => {
  const values = new Map();
  const browser = {
    localStorage: {
      getItem: key => values.get(key),
      setItem: (key, value) => values.set(key, value),
    },
  };
  for (const language of ["en", "pl"]) {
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

test("both languages supply the same interface labels", () => {
  assert.deepEqual(Object.keys(labels.pl).sort(), Object.keys(labels.en).sort());
  for (const text of Object.values(labels)) {
    for (const value of Object.values(text)) assert.ok(value.trim());
  }
});
