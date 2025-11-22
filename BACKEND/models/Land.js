const mongoose = require("mongoose");

const LandSchema = new mongoose.Schema({
    landName: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    areaSize: { type: Number, required: true },
    soilType: { type: String, required: true },
    gemTypes: { type: [String], required: true }, // Should be an array
    status: { type: String, required: true },
    imageUrl: { type: String } // Store file path
});

module.exports = mongoose.model("Land", LandSchema);
