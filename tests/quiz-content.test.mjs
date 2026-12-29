import assert from "node:assert/strict";
import test from "node:test";
import polish from "../public/data/quiz.pl.json" with { type: "json" };
import english from "../public/data/quiz.en.json" with { type: "json" };
import italian from "../public/data/quiz.it.json" with { type: "json" };
import recipesPL from "../public/data/recipes.pl.json" with { type: "json" };
import recipesEN from "../public/data/recipes.en.json" with { type: "json" };
import recipesIT from "../public/data/recipes.it.json" with { type: "json" };

function checkText(value) {
  assert.equal(typeof value, "string");
  assert.ok(value.trim());
}

for (const [language, quiz, recipes] of [
  ["pl", polish, recipesPL],
  ["en", english, recipesEN],
  ["it", italian, recipesIT],
]) {
  test(`quiz has twenty distinct questions with four answers each (${language})`, () => {
    [quiz.quizTitle, quiz.show, quiz.retry].forEach(checkText);
    assert.equal(quiz.questions.length, 20);
    const prompts = new Set();
    for (const question of quiz.questions) {
      assert.equal(question.length, 5);
      question.forEach(checkText);
      const [prompt, ...answers] = question;
      assert.equal(new Set(answers).size, 4, prompt);
      prompts.add(prompt);
    }
    assert.equal(prompts.size, 20);
  });

  test(`quiz answer positions map to the original recipe numbers (${language})`, () => {
    assert.deepEqual(
      quiz.outcomes.map(([number]) => number),
      [46, 51, 36, 41],
    );
    assert.deepEqual(
      Object.fromEntries(Object.entries(quiz.blends).map(([key, [number]]) => [key, number])),
      {
        "01": 52,
        "02": 49,
        "03": 27,
        12: 54,
        13: 55,
        23: 42,
        10: 4,
        20: 47,
        30: 50,
        21: 53,
        31: 43,
        32: 13,
      },
    );
    const results = [...quiz.outcomes, ...Object.values(quiz.blends)];
    assert.equal(new Set(results.map(([, text]) => text)).size, 16);
    for (const [number, description] of results) {
      assert.ok(
        recipes.some(recipe => recipe.number === number),
        `Missing recipe #${number}`,
      );
      checkText(description);
    }
  });
}
