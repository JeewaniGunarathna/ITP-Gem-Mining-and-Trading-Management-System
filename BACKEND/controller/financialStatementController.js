const FinancialService = require('../services/financialService');

class FinancialStatementController {
  async getBalanceSheet(req, res) {
    try {
      const balanceSheet = await FinancialService.calculateBalanceSheet();
      res.json(balanceSheet);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async getProfitAndLoss(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const profitLoss = await FinancialService.calculateProfitAndLoss(startDate, endDate);
      res.json(profitLoss);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async getPITICash(req, res) {
    try {
      const { month } = req.body;
      console.log('Controller received month:', month); // Debug log
      const pitiCash = await FinancialService.calculatePITICash(month);
      console.log('Controller sending pitiCash:', pitiCash); // Debug log
      res.json({ pitiCash });
    } catch (error) {
      console.error('Controller error:', error.message);
      res.status(500).json({ message: error.message });
    }
  }

  async getPITIExpenses(req, res) {
    try {
      const { month } = req.body;
      const expenses = await FinancialService.getPITIExpenses(month);
      res.json({ expenses });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = new FinancialStatementController();