module.exports = (quiz, answers) => {
  if (!quiz?.questions?.length) {
    return { score: 0, correct: 0 };
  }

  let correct = 0;

  quiz.questions.forEach((q, i) => {
    if (q.correctAnswer === answers[i]) correct++;
  });

  const score = Number(((correct / quiz.questions.length) * 100).toFixed(2));

  return { score, correct };
};
