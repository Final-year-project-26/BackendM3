const Badge = require("../models/Badge");

exports.createBadge = async (req, res) => {
  try {
    const { name, description, minScore } = req.body;

    if (!name || !description || typeof minScore !== "number") {
      return res.status(400).json({
        message: "Name, description, and numeric minScore are required"
      });
    }

    const badge = await Badge.create({ name, description, minScore });
    res.status(201).json(badge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBadges = async (req, res) => {
  try {
    const badges = await Badge.find().sort({ minScore: 1, name: 1 });
    res.json(badges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
