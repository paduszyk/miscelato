import assert from "node:assert/strict";
import test from "node:test";
import { scoreQuiz } from "../public/assets/quiz.js";
import polish from "../public/data/quiz.pl.json" with { type: "json" };
import english from "../public/data/quiz.en.json" with { type: "json" };

test("scoreQuiz returns the localized outcome with the most votes", () => {
  const answers = Object.freeze([0, 3, 2, 1, 1, 3, 2, 1, 0, 1, 4, 5]);
  for (const quiz of [polish, english]) {
    assert.deepEqual(scoreQuiz(quiz, answers), quiz.outcomes[1]);
  }
});

test("scoreQuiz breaks a tied vote by the first choice among the leaders", () => {
  const answers = [2, 3, 0, 0, 0, 0, 1, 3, 3, 3, 4, 5];
  assert.equal(scoreQuiz(english, answers)[0], 41);
  const reordered = [2, 0, 3, 0, 0, 0, 1, 3, 3, 3, 4, 5];
  assert.equal(scoreQuiz(english, reordered)[0], 46);
});

test("scoreQuiz resolves a three-way tie in question order", () => {
  const answers = [1, 2, 0, 3, 0, 3, 0, 3, 2, 2, 4, 5];
  assert.equal(scoreQuiz(polish, answers)[0], 36);
});

test("scoreQuiz rejects missing, extra and invalid answers", () => {
  for (const answers of [[], Array(11).fill(0), Array(13).fill(0), Array(12)]) {
    assert.throws(() => scoreQuiz(english, answers), RangeError);
  }
  for (const invalid of [-1, 6, 1.5, "0", null]) {
    assert.throws(() => scoreQuiz(english, [...Array(11).fill(0), invalid]), RangeError);
  }
});
