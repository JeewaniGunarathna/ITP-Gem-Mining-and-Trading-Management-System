// backend/models/Expense.js
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  category: {
    type: String,
    required: true,
    enum: ['withdrawal', 'payment', 'fee', 'taxes', 'insurance', 'principal', 'interest', 'transfer', 'loan', 'petty cash'], // Added enum
  },
  department: { type: String, required: true },
  type: { type: String, default: 'expense' },
  date: {
    type: Date,
    default: Date.now,
    get: function (val) {
      return val
        ? val.toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          })
        : new Date().toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          });
    },
  },
  bankBook: { type: mongoose.Schema.Types.ObjectId, ref: 'BankBook', default: null },
  referenceNumber: { type: String, unique: true },
  source: {
    type: String,
    // enum: ['Vendor Payment', 'Operational Cost', 'Employee Reimbursement', 'Utility Bill', 'Other'],
    // default: 'Other',
  },
  taxable: { type: Boolean, default: true },
});

module.exports = mongoose.model('Expense', expenseSchema);