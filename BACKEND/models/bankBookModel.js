const mongoose = require('mongoose');

const bankBookSchema = new mongoose.Schema({
  transactionType: { 
    type: String, 
    enum: [
      'deposit', 
      'withdrawal', 
      'transfer', 
      'payment', 
      'receipt', 
      'refund', 
      'fee', 
      'interest', 
      'loan', 
      'dividend', 
      'taxes', 
      'adjustment', 
      'investment',
      'principal',
      'insurance',
      'petty cash'
    ], 
    required: true 
  },
  amount: { type: Number, required: true },
  balance: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  description: { type: String }
});

module.exports = mongoose.model('BankBook', bankBookSchema);