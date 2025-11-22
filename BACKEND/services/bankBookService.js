// services/bankBookService.js
const BankBook = require('../models/bankBookModel');

// Helper function to determine balance adjustment based on transaction type
const getBalanceAdjustment = (transactionType, amount) => {
  const positiveTypes = ['deposit', 'receipt', 'refund', 'interest', 'dividend', 'investment'];
  const negativeTypes = ['withdrawal', 'payment', 'fee', 'taxes', 'insurance', 'principal', 'transfer', 'loan'];

  if (positiveTypes.includes(transactionType)) {
    return amount; // Add to balance
  } else if (negativeTypes.includes(transactionType)) {
    return -amount; // Subtract from balance
  } else if (transactionType === 'transfer') {
    // For transfers, we’d need more context (e.g., from/to accounts). Assuming neutral for now.
    return 0;
  } else if (transactionType === 'adjustment') {
    // Adjustments could be positive or negative; assume amount dictates direction
    return amount;
  } else {
    console.warn(`Unknown transaction type: ${transactionType}, treating as neutral`);
    return 0; // Default to no change for unrecognized types
  }
};

class BankBookService {
  // Create a bank book transaction and update balance
  async createBankBook(data) {
    const lastTransaction = await BankBook.findOne().sort({ date: -1 });
    const previousBalance = lastTransaction ? lastTransaction.balance : 0;

    const adjustment = getBalanceAdjustment(data.transactionType, data.amount);
    const bankBook = new BankBook({
      ...data,
      balance: previousBalance + adjustment,
    });

    console.log(`Creating transaction: ${data.transactionType}, Amount: ${data.amount}, Adjustment: ${adjustment}, New Balance: ${bankBook.balance}`);
    return await bankBook.save();
  }

  // Get all bank book transactions
  async getAllBankBooks() {
    return await BankBook.find().sort({ date: 1 });
  }

  // Get bank book transaction by ID
  async getBankBookById(id) {
    return await BankBook.findById(id);
  }

  // Update a bank book transaction and recalculate subsequent balances
  async updateBankBook(id, data) {
    const bankBook = await BankBook.findById(id);
    if (!bankBook) throw new Error('BankBook transaction not found');

    const oldAdjustment = getBalanceAdjustment(bankBook.transactionType, bankBook.amount);
    const newAdjustment = getBalanceAdjustment(data.transactionType, data.amount);
    const balanceChange = newAdjustment - oldAdjustment;

    Object.assign(bankBook, data);
    bankBook.balance = bankBook.balance + balanceChange;

    console.log(`Updating transaction: ${bankBook.transactionType}, Old Amount: ${bankBook.amount}, New Amount: ${data.amount}, Balance Change: ${balanceChange}, New Balance: ${bankBook.balance}`);
    await bankBook.save();

    // Update balances of subsequent transactions
    await this.updateSubsequentBalances(bankBook.date, balanceChange);

    return bankBook;
  }

  // Delete a bank book transaction and recalculate subsequent balances
  async deleteBankBook(id) {
    const bankBook = await BankBook.findById(id);
    if (!bankBook) throw new Error('BankBook transaction not found');

    const adjustment = getBalanceAdjustment(bankBook.transactionType, bankBook.amount);
    const amountToAdjust = -adjustment; // Reverse the original adjustment

    console.log(`Deleting transaction: ${bankBook.transactionType}, Amount: ${bankBook.amount}, Adjustment: ${adjustment}, Amount to Adjust: ${amountToAdjust}`);
    await bankBook.deleteOne();

    // Update balances of subsequent transactions
    await this.updateSubsequentBalances(bankBook.date, amountToAdjust);

    return { message: 'BankBook transaction deleted successfully' };
  }

  // Helper method to update balances of subsequent transactions
  async updateSubsequentBalances(date, amountDifference) {
    const subsequentTransactions = await BankBook.find({ date: { $gt: date } }).sort({ date: 1 });
    for (let transaction of subsequentTransactions) {
      transaction.balance += amountDifference;
      console.log(`Adjusting subsequent transaction: ${transaction.transactionType}, New Balance: ${transaction.balance}`);
      await transaction.save();
    }
  }
}

module.exports = new BankBookService();