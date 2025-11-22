const BankBookService = require('../services/bankBookService');

const bankBookController = {
  createBankBook: async (req, res) => {
    try {
      const bankBook = await BankBookService.createBankBook(req.body);
      res.status(201).json(bankBook);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  getAllBankBooks: async (req, res) => {
    try {
      const bankBooks = await BankBookService.getAllBankBooks();
      res.status(200).json(bankBooks);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }, 

  getBankBookById: async (req, res) => {
    try {
      const bankBook = await BankBookService.getBankBookById(req.params.id);
      if (!bankBook) return res.status(404).json({ error: 'BankBook transaction not found' });
      res.status(200).json(bankBook);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  updateBankBook: async (req, res) => {
    try {
      const bankBook = await BankBookService.updateBankBook(req.params.id, req.body);
      res.status(200).json(bankBook);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  deleteBankBook: async (req, res) => {
    try {
      const result = await BankBookService.deleteBankBook(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
};

module.exports = bankBookController;