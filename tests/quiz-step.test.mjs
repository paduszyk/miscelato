import assert from "node:assert/strict";
import test from "node:test";
import { quizStep } from "../public/assets/quiz.js";
import { filterRecipes } from "../public/assets/catalogue.js";
import filters from "../public/data/filters.json" with { type: "json" };
import recipesPL from "../public/data/recipes.pl.json" with { type: "json" };
import polish from "../public/data/quiz.pl.json" with { type: "json" };
import english from "../public/data/quiz.en.json" with { type: "json" };
import recipes from "../public/data/recipes.en.json" with { type: "json" };

test("quiz results resolve all four full recipes independently of catalogue filters", () => {
  for (const [quiz, catalogue] of [
    [polish, recipesPL],
    [english, recipes],
  ]) {
    const filtered = filterRecipes(
      catalogue,
      filters.recipes,
      "Enzoni",
      new Set(["gin"]),
      new Set(["bitter"]),
    );
    assert.ok(filtered.length);
    for (const [index, [number]] of quiz.outcomes.entries()) {
      assert.ok(!filtered.some(recipe => recipe.number === number));
      const answers = Array(quiz.questions.length).fill(index);
      const result = quizStep(quiz, answers, catalogue.toReversed());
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
