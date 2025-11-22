const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema({
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  department: { type: String, required: true },
  type: { type: String, default: 'deposit' },
  date: {
    type: Date,
    default: Date.now,
    get: function(val) {
      return val ? val.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }) : new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
    }
  },
  bankBook: { type: mongoose.Schema.Types.ObjectId, ref: 'BankBook', default: null },
  source: {
    type: String,
    // enum: ['Client Payment', 'Investment Return', 'Grant', 'Sales Revenue', 'Other'],
    // default: 'Other'
  },
  taxable: {
    type: Boolean,
    default: true
  },
  referenceNumber: {
    type: String,
    default: null
  }
});

module.exports = mongoose.model('Income', incomeSchema);