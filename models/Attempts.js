const mongoose = require("mongoose");

const attemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz" },
  answers: [String],
  score: Number,
  correctAnswers: Number
}, { timestamps: true });

module.exports = mongoose.model("Attempt", attemptSchema);