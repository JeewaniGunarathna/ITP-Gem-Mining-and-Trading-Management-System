// controllers/incomeController.js
const Income = require('../models/incomeModel');
const BankBookService = require('../services/bankBookService');

class IncomeController {
  async createIncome(req, res) {
    try {
      // Generate a unique referenceNumber
      const generateReferenceNumber = async () => {
        const now = new Date();
        const dateString = now.toISOString().slice(0, 10).replace(/-/g, ''); // e.g., "20250412"
        const prefix = `INC-${dateString}-`;
  
        // Find the last income record with the same prefix (e.g., "INC-20250412-")
        const lastIncome = await Income.findOne({
          referenceNumber: { $regex: `^${prefix}` }, // Match records starting with the prefix
        })
          .sort({ referenceNumber: -1 }) // Sort by referenceNumber descending to get the latest
          .exec();
  
        let sequenceNumber = 1; // Default to 1 if no records found
        if (lastIncome && lastIncome.referenceNumber) {
          const lastSequence = parseInt(lastIncome.referenceNumber.split('-')[2], 10);
          if (!isNaN(lastSequence)) {
            sequenceNumber = lastSequence + 1;
          }
        }
  
        // Format the sequence number with leading zeros (e.g., "001")
        const formattedSequence = sequenceNumber.toString().padStart(3, '0');
        return `${prefix}${formattedSequence}`; // e.g., "INC-20250412-001"
      };
  
      // Generate the referenceNumber
      const referenceNumber = await generateReferenceNumber();
  
      // Prepare the income data with new fields
      const incomeData = {
        description: req.body.description,
        amount: req.body.amount,
        date: req.body.date || Date.now(),
        category: req.body.category,
        department: req.body.department,
        type: 'income',
        source: req.body.source || 'Other',
        taxable: req.body.taxable !== undefined ? req.body.taxable : true,
        referenceNumber: referenceNumber
      };
  
      const income = new Income(incomeData);
      const savedIncome = await income.save();
  
      // Create a corresponding bank book transaction
      const bankBookData = {
        transactionType: savedIncome.category,
        amount: savedIncome.amount,
        description: `Income: ${savedIncome.description}`,
        date: savedIncome.date,
      };
      const bankBook = await BankBookService.createBankBook(bankBookData);
  
      // Link the bank book transaction to the income
      savedIncome.bankBook = bankBook._id;
      await savedIncome.save();
  
      res.status(201).json(savedIncome);
    } catch (error) {
      console.error('Error saving income:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async getIncomes(req, res) {
    try {
      // Sort by date in descending order (includes both date and time in the field)
      const incomes = await Income.find()
        .sort({ date: -1 })
        .populate('bankBook');
      res.status(200).json(incomes);
    } catch (error) {
      console.error('Error fetching incomes:', error);
      res.status(500).json({ message: error.message });
    }
  }

  async getIncomeById(req, res) {
    try {
      const income = await Income.findById(req.params.id).populate('bankBook');
      if (!income) return res.status(404).json({ message: 'Income not found' });
      res.status(200).json(income);
    } catch (error) {
      console.error('Error fetching income by ID:', error);
      res.status(500).json({ message: error.message });
    }
  }

  async updateIncome(req, res) {
    try {
      const income = await Income.findById(req.params.id);
      if (!income) return res.status(404).json({ message: 'Income not found' });

      // Prepare updated income data with new fields
      const incomeData = {
        description: req.body.description || income.description,
        amount: req.body.amount || income.amount,
        date: req.body.date || income.date,
        category: req.body.category || income.category,
        department: req.body.department || income.department,
        type: 'income',
        source: req.body.source || income.source,
        taxable: req.body.taxable !== undefined ? req.body.taxable : income.taxable,
        referenceNumber: income.referenceNumber // Keep the original referenceNumber
      };

      Object.assign(income, incomeData);
      const updatedIncome = await income.save();

      // Update the linked bank book transaction
      if (income.bankBook) {
        const bankBookData = {
          transactionType: updatedIncome.category,
          amount: updatedIncome.amount,
          description: `Income: ${updatedIncome.description}`,
          date: updatedIncome.date,
        };
        await BankBookService.updateBankBook(income.bankBook, bankBookData);
      }

      res.status(200).json(updatedIncome);
    } catch (error) {
      console.error('Error updating income:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async deleteIncome(req, res) {
    try {
      const income = await Income.findById(req.params.id);
      if (!income) return res.status(404).json({ message: 'Income not found' });

      if (income.bankBook) {
        await BankBookService.deleteBankBook(income.bankBook);
      }

      await income.deleteOne();
      res.status(200).json({ message: 'Income deleted' });
    } catch (error) {
      console.error('Error deleting income:', error);
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = new IncomeController();