const Attempt = require("../models/Attempts");

exports.getUserPerformance = async (userId) => {
  const attempts = await Attempt.find({ user: userId });

  const total = attempts.length;
  const averageScore =
    attempts.reduce((sum, attempt) => sum + attempt.score, 0) / (total || 1);
  const bestScore = attempts.reduce(
    (best, attempt) => Math.max(best, attempt.score),
    0
  );

  return {
    totalAttempts: total,
    averageScore,
    bestScore
  };
};
