// models/Salary.js
const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema({
  employeeName: { type: String, required: true },
  currency: { type: String, default: 'LKR' },
  date: { type: Date, default: Date.now },
  paymentMethod: { type: String, required: true },
  basePay: { type: Number, required: true },
  allowances: { type: Number, default: 0 },
  bonus: { type: Number, default: 0 },
  overtimePay: { type: Number, default: 0 },
  netAmount: { type: Number }, // Remove required: true since it’s calculated
  paymentPeriod: { type: String, required: true },
  notes: { type: String },
  bankBook: { type: mongoose.Schema.Types.ObjectId, ref: 'BankBook' },
}, { timestamps: true });

// Pre-save hook to calculate netAmount
salarySchema.pre('save', function (next) {
  this.netAmount = (this.basePay || 0) + (this.allowances || 0) + (this.bonus || 0) + (this.overtimePay || 0);
  console.log('Calculated netAmount:', this.netAmount); // Debug log
  next();
});

module.exports = mongoose.model('Salary', salarySchema);