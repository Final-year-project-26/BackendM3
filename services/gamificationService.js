const User = require("../models/User");
const Badge = require("../models/Badge");

exports.processGamification = async (userId, score) => {
  const pointsEarned = Math.max(0, Math.round(score));
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found for gamification update");
  }

  user.points += pointsEarned;
  user.level = Math.floor(user.points / 100) + 1;

  const badges = await Badge.find({
    minScore: { $lte: user.points }
  });

  const unlockedBadgeIds = badges.map((badge) => badge._id.toString());
  const currentBadgeIds = (user.badges || []).map((badge) => badge.toString());

  user.badges = [...new Set([...currentBadgeIds, ...unlockedBadgeIds])];

  await user.save();

  return {
    pointsEarned,
    totalPoints: user.points,
    level: user.level,
    badges: user.badges
  };
};
