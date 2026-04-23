const express = require("express");
const router = express.Router();

const { getLeaderboard } = require("../controllers/leaderboardController");

// GET leaderboard
router.get("/", getLeaderboard);

module.exports = router;