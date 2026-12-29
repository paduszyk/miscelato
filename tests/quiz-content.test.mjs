import assert from "node:assert/strict";
import test from "node:test";
import polish from "../public/data/quiz.pl.json" with { type: "json" };
import english from "../public/data/quiz.en.json" with { type: "json" };
import recipesPL from "../public/data/recipes.pl.json" with { type: "json" };
import recipesEN from "../public/data/recipes.en.json" with { type: "json" };
import { labels } from "../public/assets/language.js";

function checkText(value) {
  assert.equal(typeof value, "string");
  assert.ok(value.trim());
}

for (const [language, quiz, recipes] of [
  ["pl", polish, recipesPL],
  ["en", english, recipesEN],
]) {
  test(`quiz has twelve distinct questions with six answers each (${language})`, () => {
    [quiz.quizTitle, quiz.show, quiz.retry].forEach(checkText);
    assert.equal(quiz.questions.length, 12);
    assert.match(labels[language].quiz, new RegExp(`\\b${quiz.questions.length}\\b`));
    const prompts = new Set();
    for (const question of quiz.questions) {
      assert.equal(question.length, 7);
      question.forEach(checkText);
      const [prompt, ...answers] = question;
      assert.equal(new Set(answers).size, 6, prompt);
      prompts.add(prompt);
    }
    assert.equal(prompts.size, 12);
  });

  test(`quiz answer positions map to six recipe numbers (${language})`, () => {
    assert.deepEqual(
      quiz.outcomes.map(([number]) => number),
      [46, 51, 36, 41, 24, 13],
    );
    for (const [number, description] of quiz.outcomes) {
      assert.ok(
        recipes.some(recipe => recipe.number === number),
        `Missing recipe #${number}`,
      );
      checkText(description);
    }
  });
}

test("quiz translations keep question, answer and outcome positions aligned", () => {
  assert.equal(polish.questions.length, english.questions.length);
  for (const [index, question] of polish.questions.entries()) {
    assert.equal(question.length, english.questions[index].length);
  }
  assert.deepEqual(
    polish.outcomes.map(([number]) => number),
    english.outcomes.map(([number]) => number),
  );
});
