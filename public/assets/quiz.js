/** @file Quiz question progression and recipe outcome scoring. */

/**
 * Localized quiz content. Each answer position maps to the outcome at the same index.
 *
 * @typedef {object} Quiz
 * @property {string[][]} questions - Each row begins with a prompt followed by its choices.
 * @property {[number, string][]} outcomes - Recipe number and result text for each answer position.
 * @property {Record<string, [number, string]>} blends - Outcomes keyed by primary then secondary choice.
 */

export const roundLength = 12;

/** Draw question indices without replacement so the same round works in every language. */
export function drawQuestions(questions, random = Math.random) {
  const remaining = [...questions.keys()];
  return Array.from({ length: roundLength }, () => {
    const index = Math.floor(random() * remaining.length);
    return remaining.splice(index, 1)[0];
  });
}

/**
 * Return the next quiz question or resolve the winning recipe after the final answer.
 *
 * @param {Quiz} quiz - Content in the active language.
 * @param {number[]} answers - Zero-based choice indices in question order.
 * @param {import("./catalogue.js").Recipe[]} recipes - Full catalogue in the active language.
 * @param {number[]} order - Question indices drawn for this attempt.
 * @returns {{prompt: string, choices: string[], number: number} |
 * {recipe: import("./catalogue.js").Recipe | undefined, description: string}}
 * A question with its one-based number, or a result with its recipe if found.
 * @throws {RangeError} If scoring starts with an invalid answer count or choice index.
 */
export function quizStep(quiz, answers, recipes, order) {
  const question = quiz.questions[order[answers.length]];
  if (question) {
    const [prompt, ...choices] = question;
    return { prompt, choices, number: answers.length + 1 };
  }
  const [number, description] = scoreQuiz(quiz, answers);
  return { recipe: recipes.find(recipe => recipe.number === number), description };
}

/**
 * Blend two strong preferences unless one has a majority. Rank equal vote counts
 * by the first occurrence of each choice.
 *
 * @param {Quiz} quiz - Questions and outcomes in the active language.
 * @param {number[]} answers - One zero-based choice index per question, in question order.
 * @returns {[number, string]} Winning recipe number and localized result text.
 * @throws {RangeError} If the answer count is wrong or a choice index is invalid.
 */
export function scoreQuiz({ outcomes, blends }, answers) {
  if (!Array.isArray(answers) || answers.length !== roundLength) {
    throw new RangeError("Expected one answer per question");
  }

  const votes = outcomes.map(() => 0);
  for (const answer of answers) {
    if (!Number.isInteger(answer) || answer < 0 || answer >= outcomes.length) {
      throw new RangeError("Invalid quiz answer index");
    }
    votes[answer]++;
  }

  const [first, second] = [...new Set(answers)].sort((a, b) => votes[b] - votes[a]);
  if (votes[first] <= answers.length / 2 && votes[second] >= 3) {
    return blends[`${first}${second}`];
  }
  return outcomes[first];
}
