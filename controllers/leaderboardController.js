const User = require("../models/User");

exports.getLeaderboard = async (req, res) => {
  try {
    const users = await User.find()
      .sort({ points: -1 }) // highest points first
      .select("name email points level")
      .limit(10); // top 10 users

    res.status(200).json(users);

  } catch (err) {
    console.error("Leaderboard Error:", err);
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};