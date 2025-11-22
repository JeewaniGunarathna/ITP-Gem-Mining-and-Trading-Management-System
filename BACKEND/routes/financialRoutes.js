const express = require('express');
const router = express.Router();
const incomeController = require('../controller/incomeController');
const expenseController = require('../controller/expenseController');
const salaryController = require('../controller/salaryController');
const bankBookController = require('../controller/bankBookController');
const financialStatementController = require('../controller/financialStatementController');
const PettyCashController = require('../controller/PettyCashController');

// Income Routes
router.post('/incomes', incomeController.createIncome);
router.get('/incomes', incomeController.getIncomes);
router.put('/incomes/:id', incomeController.updateIncome);
router.delete('/incomes/:id', incomeController.deleteIncome);

// Expense Routes
router.post('/expenses', expenseController.createExpense);
router.get('/expenses', expenseController.getExpenses);
router.put('/expenses/:id', expenseController.updateExpense);
router.delete('/expenses/:id', expenseController.deleteExpense);
router.get('/fetch-assign', PettyCashController.fetchAndAssignPettyCash);

// Salary Routes
router.post('/salaries/', salaryController.createSalary);
router.get('/salaries/', salaryController.getAllSalaries);
router.get('/salaries/:id', salaryController.getSalaryById);
router.put('/salaries/:id', salaryController.updateSalary);
router.delete('/salaries/:id', salaryController.deleteSalary);

// Bank Book Routes
router.post('/bankbooks/', bankBookController.createBankBook);
router.get('/bankbooks/', bankBookController.getAllBankBooks);
router.get('/bankbooks/:id', bankBookController.getBankBookById);
router.put('/bankbooks/:id', bankBookController.updateBankBook);
router.delete('/bankbooks/:id', bankBookController.deleteBankBook);

// Financial Statements
router.get('/balance-sheet', financialStatementController.getBalanceSheet);
router.get('/profit-loss', financialStatementController.getProfitAndLoss);
router.post('/piti-cash', financialStatementController.getPITICash);
router.post('/piti-expenses', financialStatementController.getPITIExpenses);

// CRUD for PettyCash
router.get('/petty', PettyCashController.getPettyCash); // Read
router.post('/release', PettyCashController.releaseCash); // Create (release cash)
router.put('/transaction/:transactionId', PettyCashController.updateTransaction); // Update
router.delete('/transaction/:transactionId', PettyCashController.deleteTransaction); // Delete

module.exports = router;