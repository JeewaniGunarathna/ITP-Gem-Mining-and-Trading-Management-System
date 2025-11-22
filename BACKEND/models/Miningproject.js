const mongoose = require("mongoose");

const MiningProjectSchema = new mongoose.Schema({


  name: { type: String, required: true },

  description: String,

  budget: { type: Number, required: true },

  assignedLand: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Land",
    required: true,
  },

  assignedMachines: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Machine",
  }],
  
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model("MiningProject", MiningProjectSchema);
