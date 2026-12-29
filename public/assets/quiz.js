/** @file Quiz question progression and recipe outcome scoring. */

/**
 * Localized quiz content. Each answer position maps to the outcome at the same index.
 *
 * @typedef {object} Quiz
 * @property {string[][]} questions - Each row begins with a prompt followed by its choices.
 * @property {[number, string][]} outcomes - Recipe number and result text for each answer position.
 */

/**
 * Return the next quiz question or resolve the winning recipe after the final answer.
 *
 * @param {Quiz} quiz - Content in the active language.
 * @param {number[]} answers - Zero-based choice indices in question order.
 * @param {import("./catalogue.js").Recipe[]} recipes - Full catalogue in the active language.
 * @returns {{prompt: string, choices: string[], number: number} |
 * {recipe: import("./catalogue.js").Recipe | undefined, description: string}}
 * A question with its one-based number, or a result with its recipe if found.
 * @throws {RangeError} If scoring starts with an invalid answer count or choice index.
 */
export function quizStep(quiz, answers, recipes) {
  const question = quiz.questions[answers.length];
  if (question) {
    const [prompt, ...choices] = question;
    return { prompt, choices, number: answers.length + 1 };
  }
  const [number, description] = scoreQuiz(quiz, answers);
  return { recipe: recipes.find(recipe => recipe.number === number), description };
}

/**
 * Return the outcome with the most votes. A tie goes to the first answer in question
 * order that voted for one of the tied outcomes.
 *
 * @param {Quiz} quiz - Questions and outcomes in the active language.
 * @param {number[]} answers - One zero-based choice index per question, in question order.
 * @returns {[number, string]} Winning recipe number and localized result text.
 * @throws {RangeError} If the answer count is wrong or a choice index is invalid.
 */
export function scoreQuiz({ questions, outcomes }, answers) {
  if (!Array.isArray(answers) || answers.length !== questions.length) {
    throw new RangeError("Expected one answer per question");
  }

  const votes = outcomes.map(() => 0);
  for (const answer of answers) {
    if (!Number.isInteger(answer) || answer < 0 || answer >= outcomes.length) {
      throw new RangeError("Invalid quiz answer index");
    }
    votes[answer]++;
  }

  const highest = Math.max(...votes);
  const winner = answers.find(answer => votes[answer] === highest);
  return outcomes[winner];
}
