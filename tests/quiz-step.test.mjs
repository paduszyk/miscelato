import assert from "node:assert/strict";
import test from "node:test";
import { quizStep } from "../docs/assets/quiz.js";
import polish from "../docs/data/quiz.pl.json" with { type: "json" };
import english from "../docs/data/quiz.en.json" with { type: "json" };
import recipes from "../docs/data/recipes.en.json" with { type: "json" };

test("quizStep keeps the current question and choice order across languages", () => {
  const answers = [2, 0, 3];
  for (const quiz of [polish, english]) {
    const step = quizStep(quiz, answers, recipes);
    assert.equal(step.number, 4);
    assert.deepEqual([step.prompt, ...step.choices], quiz.questions[3]);
  }
});

test("quizStep shows the tenth question, resolves the result by number and restarts", () => {
  const answers = Array(9).fill(3);
  assert.equal(quizStep(english, answers, recipes).number, 10);
  answers.push(3);
  const result = quizStep(english, answers, recipes.toReversed());
  assert.equal(result.recipe.number, 41);
  assert.equal(result.description, english.outcomes[3][1]);
  assert.equal(quizStep(english, [], recipes).number, 1);
});
