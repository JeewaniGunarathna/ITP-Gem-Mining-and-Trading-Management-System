const Income = require('../models/incomeModel');
const Expense = require('../models/expenseModel');
const Salary = require('../models/salaryModel');
const BankBook = require('../models/bankBookModel');

class FinancialService {
  async calculateBalanceSheet() {
    try {
      const bankBooks = await BankBook.find();
  
      const assetTransactionTypes = ['deposit', 'receipt', 'refund', 'dividend', 'investment', 'interest'];
      const liabilityTransactionTypes = ['withdrawal', 'payment', 'fee', 'taxes', 'insurance', 'principal', 'transfer', 'loan'];
  
      const totalAssets = bankBooks
        .filter((item) => assetTransactionTypes.includes(item.transactionType))
        .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  
      const totalLiabilities = bankBooks
        .filter((item) => liabilityTransactionTypes.includes(item.transactionType))
        .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  
      return {
        totalAssets,
        totalLiabilities,
        netWorth: totalAssets - totalLiabilities
      };
    } catch (error) {
      console.error('Error calculating balance sheet:', error.message);
      throw new Error('Failed to calculate balance sheet');
    }
  }

  async calculateProfitAndLoss(startDate, endDate) {
    const incomes = await Income.find({
      date: { $gte: startDate, $lte: endDate }
    });
    const expenses = await Expense.find({
      date: { $gte: startDate, $lte: endDate }
    });

    const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);

    return {
      totalIncome,
      totalExpenses,
      netProfit: totalIncome - totalExpenses
    };
  }

  async calculatePITICash(month) {
    try {
      const query = {
        category: { $in: ['principal', 'interest', 'taxes', 'insurance'] }
      };
  
      // If month is provided, add date range filter
      if (month) {
        console.log('Received month:', month); // Debug log
        // Expect month in format 'YYYY-MM'
        const [year, monthNum] = month.split('-').map(Number);
        if (!year || !monthNum || monthNum < 1 || monthNum > 12) {
          throw new Error('Invalid month format. Use YYYY-MM');
        }
  
        const startDate = new Date(year, monthNum - 1, 1); // First day of the month
        const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999); // Last day of the month
  
        query.date = {
          $gte: startDate,
          $lte: endDate
        };
      }
  
      console.log('PITI Cash Query:', JSON.stringify(query)); // Debug log
      const expenses = await Expense.find(query);
      console.log('Found expenses:', expenses); // Debug log
      const total = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      console.log('Calculated PITI Cash:', total); // Debug log
      return total;
    } catch (error) {
      console.error('Error calculating PITI cash:', error.message);
      throw new Error('Failed to calculate PITI cash');
    }
  }

  async getPITIExpenses(month) {
    try {
      const query = {
        category: { $in: ['principal', 'interest', 'taxes', 'insurance'] }
      };
  
      // If month is provided, add date range filter
      if (month) {
        // Expect month in format 'YYYY-MM'
        const [year, monthNum] = month.split('-').map(Number);
        if (!year || !monthNum || monthNum < 1 || monthNum > 12) {
          throw new Error('Invalid month format. Use YYYY-MM');
        }
  
        const startDate = new Date(year, monthNum - 1, 1); // First day of the month
        const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999); // Last day of the month
  
        query.date = {
          $gte: startDate,
          $lte: endDate
        };
      }
  
      const expenses = await Expense.find(query).select(
        'description amount category department type date'
      );
      return expenses;
    } catch (error) {
      console.error('Error fetching PITI expenses:', error.message);
      throw new Error('Failed to fetch PITI expenses');
    }
  }
}

module.exports = new FinancialService();