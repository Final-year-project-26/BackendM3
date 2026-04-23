const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const { submitAttempt } = require("../controllers/attemptController");

// protected route
router.post("/submit", auth, submitAttempt);

// optional debug route
router.get("/", auth, (req, res) => {
  res.json({ message: "Attempts route working", user: req.user });
});

module.exports = router;