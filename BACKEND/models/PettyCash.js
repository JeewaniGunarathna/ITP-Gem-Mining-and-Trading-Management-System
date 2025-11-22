// backend/models/PettyCash.js
// const mongoose = require('mongoose');

// const pettyCashSchema = new mongoose.Schema({
//   totalBalance: {
//     type: Number,
//     required: true,
//     default: 0,
//   },
//   transactions: [
//     {
//       amount: { type: Number, required: true },
//       description: { type: String, required: true },
//       date: { type: Date, default: Date.now },
//       referenceNumber: { type: String, required: true, unique: true },
//     },
//   ],
// }, { timestamps: true });

// module.exports = mongoose.model('PettyCash', pettyCashSchema);

// backend/models/PettyCash.js
const mongoose = require('mongoose');

const pettyCashSchema = new mongoose.Schema({
  totalBalance: {
    type: Number,
    required: true,
    default: 0,
  },
  transactions: [
    {
      amount: { type: Number, required: true },
      description: { type: String, required: true },
      date: { type: Date, required: true }, // selectable date
      referenceNumber: { type: String, required: true, unique: true },
      department: {
        type: String,
        required: true,
        enum: ['HR', 'Land', 'Investor', 'Machine']
      },
      category: {
        type: String,
        required: true,
        enum: ['Travel', 'Photo Copy', 'Office Supplier', 'Postage', 'Minor Repairs']
      }
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model('PettyCash', pettyCashSchema);