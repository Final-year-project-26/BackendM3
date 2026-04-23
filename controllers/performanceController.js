const Attempt = require("../models/Attempts");

exports.getPerformance = async (req, res) => {
  try {
    const userId = req.user.id;

    const attempts = await Attempt.find({ user: userId });

    if (attempts.length === 0) {
      return res.json({
        totalAttempts: 0,
        averageScore: 0
      });
    }

    const totalAttempts = attempts.length;

    const totalScore = attempts.reduce((sum, a) => sum + a.score, 0);

    const averageScore = totalScore / totalAttempts;

    res.json({
      totalAttempts,
      averageScore: Math.round(averageScore)
    });

  } catch (err) {
    console.error("Performance error:", err);
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const attempts = await Attempt.find({ user: userId })
      .sort({ createdAt: 1 })
      .select("score createdAt");

    res.json(attempts);

  } catch (err) {
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};
