const Attempt = require("../models/Attempts");
const Quiz = require("../models/Quiz");
const { processGamification } = require("../services/gamificationService");
const calculateScore = require("../utils/calculateScore");

exports.submitAttempt = async (req, res) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !Array.isArray(answers)) {
      return res.status(400).json({
        message: "quizId and answers array are required"
      });
    }

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        message: "Quiz not found"
      });
    }

    const { score, correct } = calculateScore(quiz, answers);
    const total = quiz.questions.length;

    const attempt = await Attempt.create({
      user: req.user.id,
      quiz: quizId,
      score,
      answers,
      correctAnswers: correct
    });

    const gamification = await processGamification(req.user.id, score);

    res.status(200).json({
      attemptId: attempt._id,
      score,
      correct,
      total,
      ...gamification
    });
  } catch (err) {
    console.error("Attempt Error:", err);
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};
