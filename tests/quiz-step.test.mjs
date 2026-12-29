import assert from "node:assert/strict";
import test from "node:test";
import { drawQuestions, quizStep, resultWait } from "../public/assets/quiz.js";
import { filterRecipes } from "../public/assets/catalogue.js";
import filters from "../public/data/filters.json" with { type: "json" };
import recipesPL from "../public/data/recipes.pl.json" with { type: "json" };
import italian from "../public/data/quiz.it.json" with { type: "json" };
import recipesIT from "../public/data/recipes.it.json" with { type: "json" };
import polish from "../public/data/quiz.pl.json" with { type: "json" };
import english from "../public/data/quiz.en.json" with { type: "json" };
import recipes from "../public/data/recipes.en.json" with { type: "json" };

const order = drawQuestions(english.questions, () => 0.99);

test("the result waits 1.5 seconds after the final answer", () => {
  assert.equal(resultWait(1000, 1000), 1500);
  assert.equal(resultWait(1000, 2499), 1);
  assert.equal(resultWait(1000, 2500), 0);
  assert.equal(resultWait(1000, 4000), 0);
});

test("a round draws twelve distinct questions without changing the pool", () => {
  const pool = Object.freeze([...english.questions]);
  assert.deepEqual(
    order.map(draw => draw.question),
    Array.from({ length: 12 }, (_, i) => 19 - i),
  );
  assert.deepEqual(
    drawQuestions(pool, () => 0).map(draw => draw.question),
    Array.from({ length: 12 }, (_, i) => i),
  );
});

test("each question has its own shuffle and scores by the original choice index", () => {
  const round = drawQuestions(english.questions, () => 0);
  for (const draw of round.slice(0, 6)) draw.choices.reverse();
  const answers = [];
  for (let i = 0; i < round.length; i++) {
    const { choices } = quizStep(english, answers, recipes, round);
    assert.deepEqual(
      choices.map(choice => choice.index),
      i >= 6 ? [0, 1, 2, 3] : [3, 2, 1, 0],
    );
    answers.push(choices[i >= 6 ? 0 : 3].index);
  }
  assert.equal(quizStep(english, answers, recipes, round).recipe.number, 46);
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
    const [prompt, ...labels] = quiz.questions[16];
    assert.equal(step.prompt, prompt);
    assert.deepEqual(
      step.choices,
      [3, 2, 1, 0].map(index => ({ index, text: labels[index] })),
    );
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
