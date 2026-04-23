const mongoose = require("mongoose");

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  minScore: { type: Number, required: true, min: 0 }
});

module.exports = mongoose.model("Badge", badgeSchema);
