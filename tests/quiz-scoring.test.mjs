import assert from "node:assert/strict";
import test from "node:test";
import { scoreQuiz } from "../public/assets/quiz.js";
import polish from "../public/data/quiz.pl.json" with { type: "json" };
import english from "../public/data/quiz.en.json" with { type: "json" };

test("scoreQuiz returns the localized outcome with the most votes", () => {
  const answers = Object.freeze([0, 3, 2, 1, 1, 3, 2, 1, 1, 1, 1, 1]);
  for (const quiz of [polish, english]) {
    assert.deepEqual(scoreQuiz(quiz, answers), quiz.outcomes[1]);
  }
});

test("scoreQuiz blends strong preferences in either order unless one has a majority", () => {
  assert.equal(scoreQuiz(english, [3, 0, 0, 0, 0, 0, 0, 3, 3, 1, 1, 2]), english.blends["03"]);
  assert.equal(scoreQuiz(english, [0, 3, 3, 3, 3, 3, 3, 0, 0, 1, 1, 2]), english.blends["30"]);
  assert.equal(scoreQuiz(english, [0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 3, 3]), english.outcomes[0]);
  assert.equal(scoreQuiz(english, [0, 0, 0, 0, 0, 0, 1, 1, 2, 2, 3, 3]), english.outcomes[0]);
});

test("scoreQuiz ranks tied preferences by first appearance", () => {
  assert.equal(scoreQuiz(polish, [1, 2, 0, 3, 0, 3, 0, 3, 2, 2, 0, 2]), polish.blends["20"]);
  assert.equal(scoreQuiz(polish, [1, 3, 0, 2, 0, 3, 0, 3, 2, 2, 0, 3]), polish.blends["30"]);
});

test("scoreQuiz rejects missing, extra and invalid answers", () => {
  for (const answers of [[], Array(11).fill(0), Array(13).fill(0), Array(12)]) {
    assert.throws(() => scoreQuiz(english, answers), RangeError);
  }
  for (const invalid of [-1, 4, 1.5, "0", null]) {
    assert.throws(() => scoreQuiz(english, [...Array(11).fill(0), invalid]), RangeError);
  }
});
