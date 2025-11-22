// // backend/controllers/PettyCashController.js
// const PettyCash = require('../models/PettyCash');
// const Expense = require('../models/expenseModel');

// class PettyCashController {
//   constructor() {
//     // Bind all methods to this instance
//     this.initializePettyCash = this.initializePettyCash.bind(this);
//     this.fetchAndAssignPettyCash = this.fetchAndAssignPettyCash.bind(this);
//     this.releaseCash = this.releaseCash.bind(this);
//     this.getPettyCash = this.getPettyCash.bind(this);
//     this.updateTransaction = this.updateTransaction.bind(this);
//     this.deleteTransaction = this.deleteTransaction.bind(this);
//   }

//   async initializePettyCash() {
//     let pettyCash = await PettyCash.findOne();
//     if (!pettyCash) {
//       pettyCash = new PettyCash({ totalBalance: 0, transactions: [] });
//       await pettyCash.save();
//     }
//     return pettyCash;
//   }

//   async fetchAndAssignPettyCash(req, res) {
//     try {
//       const pettyCashExpenses = await Expense.find({ category: 'petty cash' });
//       const totalPettyCash = pettyCashExpenses.reduce((sum, expense) => sum + expense.amount, 0);

//       let pettyCash = await this.initializePettyCash();

//       const releasedAmount = pettyCash.transactions.reduce((sum, tx) => sum + tx.amount, 0);
//       pettyCash.totalBalance = totalPettyCash - releasedAmount;
//       await pettyCash.save();

//       res.status(200).json({ totalPettyCashAllocated: totalPettyCash, currentBalance: pettyCash.totalBalance });
//     } catch (error) {
//       console.error('Error fetching petty cash:', error);
//       res.status(400).json({ message: error.message });
//     }
//   }

//   async releaseCash(req, res) {
//     try {
//       const { amount, description } = req.body;

//       if (!amount || amount <= 0) {
//         return res.status(400).json({ message: 'Amount must be a positive number.' });
//       }
//       if (!description) {
//         return res.status(400).json({ message: 'Description is required.' });
//       }

//       let pettyCash = await this.initializePettyCash();

//       if (pettyCash.totalBalance < amount) {
//         return res.status(400).json({ message: 'Insufficient petty cash balance.' });
//       }

//       const now = new Date();
//       const dateString = now.toISOString().slice(0, 10).replace(/-/g, '');
//       const prefix = `PC-TX-${dateString}-`;
//       const lastTransaction = await PettyCash.findOne(
//         { 'transactions.referenceNumber': { $regex: `^${prefix}` } },
//         { 'transactions.$': 1 }
//       ).sort({ 'transactions.referenceNumber': -1 });

//       let sequenceNumber = 1;
//       if (lastTransaction && lastTransaction.transactions.length > 0) {
//         const lastSequence = parseInt(lastTransaction.transactions[0].referenceNumber.split('-')[3], 10);
//         if (!isNaN(lastSequence)) {
//           sequenceNumber = lastSequence + 1;
//         }
//       }
//       const formattedSequence = sequenceNumber.toString().padStart(3, '0');
//       const referenceNumber = `${prefix}${formattedSequence}`;

//       pettyCash.transactions.push({ amount, description, referenceNumber });
//       pettyCash.totalBalance -= amount;
//       await pettyCash.save();

//       res.status(201).json(pettyCash);
//     } catch (error) {
//       console.error('Error releasing petty cash:', error);
//       res.status(400).json({ message: error.message });
//     }
//   }

//   async getPettyCash(req, res) {
//     try {
//       const pettyCash = await this.initializePettyCash();
//       res.status(200).json(pettyCash);
//     } catch (error) {
//       console.error('Error fetching petty cash:', error);
//       res.status(400).json({ message: error.message });
//     }
//   }

//   async updateTransaction(req, res) {
//     try {
//       const { transactionId } = req.params;
//       const { amount, description } = req.body;

//       let pettyCash = await this.initializePettyCash();
//       const transaction = pettyCash.transactions.id(transactionId);
//       if (!transaction) {
//         return res.status(404).json({ message: 'Transaction not found.' });
//       }

//       pettyCash.totalBalance += transaction.amount;
//       if (amount && amount > 0) {
//         if (pettyCash.totalBalance < amount) {
//           return res.status(400).json({ message: 'Insufficient balance for updated amount.' });
//         }
//         transaction.amount = amount;
//         pettyCash.totalBalance -= amount;
//       }
//       if (description) transaction.description = description;

//       await pettyCash.save();
//       res.status(200).json(pettyCash);
//     } catch (error) {
//       console.error('Error updating transaction:', error);
//       res.status(400).json({ message: error.message });
//     }
//   }

//   async deleteTransaction(req, res) {
//     try {
//       const { transactionId } = req.params;

//       let pettyCash = await this.initializePettyCash();
//       const transaction = pettyCash.transactions.id(transactionId);
//       if (!transaction) {
//         return res.status(404).json({ message: 'Transaction not found.' });
//       }

//       pettyCash.totalBalance += transaction.amount;
//       pettyCash.transactions.pull(transactionId);
//       await pettyCash.save();

//       res.status(200).json(pettyCash);
//     } catch (error) {
//       console.error('Error deleting transaction:', error);
//       res.status(400).json({ message: error.message });
//     }
//   }
// }

// module.exports = new PettyCashController();

// backend/controllers/PettyCashController.js
const PettyCash = require('../models/PettyCash');
const Expense = require('../models/expenseModel');

class PettyCashController {
  constructor() {
    this.initializePettyCash = this.initializePettyCash.bind(this);
    this.fetchAndAssignPettyCash = this.fetchAndAssignPettyCash.bind(this);
    this.releaseCash = this.releaseCash.bind(this);
    this.getPettyCash = this.getPettyCash.bind(this);
    this.updateTransaction = this.updateTransaction.bind(this); 
    this.deleteTransaction = this.deleteTransaction.bind(this);
  }

  async initializePettyCash() {
    let pettyCash = await PettyCash.findOne();
    if (!pettyCash) {
      pettyCash = new PettyCash({ totalBalance: 0, transactions: [] });
      await pettyCash.save();
    }
    return pettyCash;
  }

  async fetchAndAssignPettyCash(req, res) {
    try {
      const pettyCashExpenses = await Expense.find({ category: 'petty cash' });
      const totalPettyCash = pettyCashExpenses.reduce((sum, expense) => sum + expense.amount, 0);

      let pettyCash = await this.initializePettyCash();

      const releasedAmount = pettyCash.transactions.reduce((sum, tx) => sum + tx.amount, 0);
      pettyCash.totalBalance = totalPettyCash - releasedAmount;
      await pettyCash.save();

      res.status(200).json({ totalPettyCashAllocated: totalPettyCash, currentBalance: pettyCash.totalBalance });
    } catch (error) {
      console.error('Error fetching petty cash:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async releaseCash(req, res) {
    try {
      const { amount, description, date, department, category } = req.body;

      if (!amount || amount <= 0) {
        return res.status(400).json({ message: 'Amount must be a positive number.' });
      }
      if (!description) {
        return res.status(400).json({ message: 'Description is required.' });
      }
      if (!date || !department || !category) {
        return res.status(400).json({ message: 'Date, department, and category are required.' });
      }

      let pettyCash = await this.initializePettyCash();

      if (pettyCash.totalBalance < amount) {
        return res.status(400).json({ message: 'Insufficient petty cash balance.' });
      }

      const now = new Date();
      const dateString = now.toISOString().slice(0, 10).replace(/-/g, '');
      const prefix = `PC-TX-${dateString}-`;
      const lastTransaction = await PettyCash.findOne(
        { 'transactions.referenceNumber': { $regex: `^${prefix}` } },
        { 'transactions.$': 1 }
      ).sort({ 'transactions.referenceNumber': -1 });

      let sequenceNumber = 1;
      if (lastTransaction && lastTransaction.transactions.length > 0) {
        const lastSequence = parseInt(lastTransaction.transactions[0].referenceNumber.split('-')[3], 10);
        if (!isNaN(lastSequence)) {
          sequenceNumber = lastSequence + 1;
        }
      }
      const formattedSequence = sequenceNumber.toString().padStart(3, '0');
      const referenceNumber = `${prefix}${formattedSequence}`;

      pettyCash.transactions.push({ amount, description, date, department, category, referenceNumber });
      pettyCash.totalBalance -= amount;
      await pettyCash.save();

      res.status(201).json(pettyCash);
    } catch (error) {
      console.error('Error releasing petty cash:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async getPettyCash(req, res) {
    try {
      const pettyCash = await this.initializePettyCash();
      res.status(200).json(pettyCash);
    } catch (error) {
      console.error('Error fetching petty cash:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async updateTransaction(req, res) {
    try {
      const { transactionId } = req.params;
      const { amount, description, date, department, category } = req.body;

      let pettyCash = await this.initializePettyCash();
      const transaction = pettyCash.transactions.id(transactionId);
      if (!transaction) {
        return res.status(404).json({ message: 'Transaction not found.' });
      }

      pettyCash.totalBalance += transaction.amount;
      if (amount && amount > 0) {
        if (pettyCash.totalBalance < amount) {
          return res.status(400).json({ message: 'Insufficient balance for updated amount.' });
        }
        transaction.amount = amount;
        pettyCash.totalBalance -= amount;
      }
      if (description) transaction.description = description;
      if (date) transaction.date = date;
      if (department) transaction.department = department;
      if (category) transaction.category = category;

      await pettyCash.save();
      res.status(200).json(pettyCash);
    } catch (error) {
      console.error('Error updating transaction:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async deleteTransaction(req, res) {
    try {
      const { transactionId } = req.params;

      let pettyCash = await this.initializePettyCash();
      const transaction = pettyCash.transactions.id(transactionId);
      if (!transaction) {
        return res.status(404).json({ message: 'Transaction not found.' });
      }

      pettyCash.totalBalance += transaction.amount;
      pettyCash.transactions.pull(transactionId);
      await pettyCash.save();

      res.status(200).json(pettyCash);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new PettyCashController();