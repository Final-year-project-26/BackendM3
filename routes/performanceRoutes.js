const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const {
  getPerformance,
  getHistory
} = require("../controllers/performanceController");

router.get("/", auth, getPerformance);
router.get("/history", auth, getHistory);

module.exports = router;