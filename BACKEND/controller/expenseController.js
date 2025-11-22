const Expense = require('../models/expenseModel');
const BankBookService = require('../services/bankBookService');

class ExpenseController {
  async createExpense(req, res) {
    try {
      // Generate referenceNumber in the format "EXP-YYYYMMDD-XXX"
      const today = new Date();
      const dateStr = today.toISOString().slice(0, 10).replace(/-/g, ''); // e.g., "20250412"
      const prefix = `EXP-${dateStr}-`;
      const lastExpense = await Expense.findOne({ referenceNumber: { $regex: `^${prefix}` } })
        .sort({ referenceNumber: -1 })
        .exec();
      let sequence = 1;
      if (lastExpense) {
        const lastSequence = parseInt(lastExpense.referenceNumber.split('-')[2]);
        sequence = lastSequence + 1;
      }
      const referenceNumber = `${prefix}${String(sequence).padStart(3, '0')}`; // e.g., "EXP-20250412-001"

      const expenseData = {
        description: req.body.description,
        amount: req.body.amount,
        date: req.body.date || Date.now(),
        category: req.body.category,
        department: req.body.department,
        type: 'expense',
        referenceNumber, // Set the generated referenceNumber
        source: req.body.source || 'Other', // New field: Source from request body
        taxable: req.body.taxable !== undefined ? req.body.taxable : true, // New field: Taxable from request body
      };

      const expense = new Expense(expenseData);
      const savedExpense = await expense.save();

      const bankBookData = {
        transactionType: savedExpense.category,
        amount: savedExpense.amount,
        description: `Expense: ${savedExpense.description} (Ref: ${savedExpense.referenceNumber})`, // Include referenceNumber in description
        date: savedExpense.date,
      };
      const bankBook = await BankBookService.createBankBook(bankBookData);

      savedExpense.bankBook = bankBook._id;
      await savedExpense.save();

      res.status(201).json(savedExpense);
    } catch (error) {
      console.error('Error saving expense:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async getExpenses(req, res) {
    try {
      const expenses = await Expense.find()
        .sort({ date: -1 })
        .populate('bankBook');
      res.status(200).json(expenses);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async getExpenseById(req, res) {
    try {
      const expense = await Expense.findById(req.params.id).populate('bankBook');
      if (!expense) return res.status(404).json({ message: 'Expense not found' });
      res.status(200).json(expense);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async updateExpense(req, res) {
    try {
      const expense = await Expense.findById(req.params.id);
      if (!expense) return res.status(404).json({ message: 'Expense not found' });

      const expenseData = {
        description: req.body.description || expense.description,
        amount: req.body.amount || expense.amount,
        date: req.body.date || expense.date,
        category: req.body.category || expense.category,
        department: req.body.department || expense.department,
        type: 'expense',
        source: req.body.source || expense.source, // Update source
        taxable: req.body.taxable !== undefined ? req.body.taxable : expense.taxable, // Update taxable
      };

      Object.assign(expense, expenseData);
      const updatedExpense = await expense.save();

      if (expense.bankBook) {
        const bankBookData = {
          amount: updatedExpense.amount,
          description: `Expense: ${updatedExpense.description} (Ref: ${updatedExpense.referenceNumber})`, // Include referenceNumber in description
          date: updatedExpense.date,
        };
        await BankBookService.updateBankBook(expense.bankBook, bankBookData);
      }

      res.json(updatedExpense);
    } catch (error) {
      console.error('Error updating expense:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async deleteExpense(req, res) {
    try {
      const expense = await Expense.findById(req.params.id);
      if (!expense) return res.status(404).json({ message: 'Expense not found' });

      if (expense.bankBook) {
        await BankBookService.deleteBankBook(expense.bankBook);
      }

      await expense.deleteOne();
      res.json({ message: 'Expense deleted' });
    } catch (error) {
      console.error('Error deleting expense:', error);
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = new ExpenseController();