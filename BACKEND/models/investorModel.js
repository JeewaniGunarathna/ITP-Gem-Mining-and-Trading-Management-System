const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const investorSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    funds: {
        type: Number,
        required: true,
    },
    contact: {
        type: Number,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    image: {
        type: String, // Stores the image filename
        required: true,
    }
});

const Investor = mongoose.model("Investor", investorSchema);
module.exports = Investor;
