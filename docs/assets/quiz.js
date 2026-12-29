export function quizStep(quiz, answers, recipes) {
  const question = quiz.questions[answers.length];
  if (question) {
    const [prompt, ...choices] = question;
    return { prompt, choices, number: answers.length + 1 };
  }
  const [number, description] = scoreQuiz(quiz, answers);
  return { recipe: recipes.find(recipe => recipe.number === number), description };
}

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
