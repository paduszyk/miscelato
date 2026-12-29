import assert from "node:assert/strict";
import test from "node:test";
import { drawQuestions, quizStep } from "../public/assets/quiz.js";
import { filterRecipes } from "../public/assets/catalogue.js";
import filters from "../public/data/filters.json" with { type: "json" };
import recipesPL from "../public/data/recipes.pl.json" with { type: "json" };
import italian from "../public/data/quiz.it.json" with { type: "json" };
import recipesIT from "../public/data/recipes.it.json" with { type: "json" };
import polish from "../public/data/quiz.pl.json" with { type: "json" };
import english from "../public/data/quiz.en.json" with { type: "json" };
import recipes from "../public/data/recipes.en.json" with { type: "json" };

const order = drawQuestions(english.questions, () => 0.99);

test("a round draws twelve distinct questions without changing the pool", () => {
  const pool = Object.freeze([...english.questions]);
  assert.deepEqual(
    order,
    Array.from({ length: 12 }, (_, i) => 19 - i),
  );
  assert.deepEqual(
    drawQuestions(pool, () => 0),
    Array.from({ length: 12 }, (_, i) => i),
  );
});

test("quiz results resolve all sixteen full recipes independently of catalogue filters", () => {
  for (const [quiz, catalogue] of [
    [polish, recipesPL],
    [english, recipes],
    [italian, recipesIT],
  ]) {
    const filtered = filterRecipes(
      catalogue,
      filters.recipes,
      "Enzoni",
      new Set(["gin"]),
      new Set(["bitter"]),
    );
    assert.ok(filtered.length);
    const cases = [
      ...quiz.outcomes.map((outcome, index) => [Array(12).fill(index), outcome]),
      ...Object.entries(quiz.blends).map(([pair, outcome]) => [
        Array.from(pair.repeat(6), Number),
        outcome,
      ]),
    ];
    for (const [answers, [number, description]] of cases) {
      assert.ok(!filtered.some(recipe => recipe.number === number));
      const result = quizStep(quiz, answers, catalogue.toReversed(), order);
      assert.equal(result.description, description);
      assert.equal(
        result.recipe,
        catalogue.find(recipe => recipe.number === number),
      );
      assert.ok(result.recipe.ingredients && result.recipe.method);
    }
  }
});

test("quizStep keeps the current question and choice order across languages", () => {
  const answers = [2, 0, 3];
  for (const quiz of [polish, english, italian]) {
    const step = quizStep(quiz, answers, recipes, order);
    assert.equal(step.number, 4);
    assert.deepEqual([step.prompt, ...step.choices], quiz.questions[16]);
  }
});

test("quizStep shows the twelfth question, resolves the result by number and restarts", () => {
  const answers = Array(11).fill(3);
  assert.equal(quizStep(english, answers, recipes, order).number, 12);
  answers.push(3);
  const result = quizStep(english, answers, recipes.toReversed(), order);
  assert.equal(result.recipe.number, 41);
  assert.equal(result.description, english.outcomes[3][1]);
  assert.equal(quizStep(english, [], recipes, order).number, 1);
});
