const Salary = require('../models/salaryModel');
const BankBookService = require('./bankBookService');

class SalaryService {
  async createSalary(data) {
    const salary = new Salary(data);
    const savedSalary = await salary.save();

    // Create a corresponding bank book transaction using netAmount
    const bankBookData = {
      transactionType: 'payment',
      amount: savedSalary.netAmount, // Use netAmount instead of amount
      description: `Salary payment to ${savedSalary.employeeName} for ${savedSalary.paymentPeriod}`,
      date: savedSalary.date,
    };
    const bankBook = await BankBookService.createBankBook(bankBookData);

    // Link the bank book transaction to the salary
    savedSalary.bankBook = bankBook._id;
    await savedSalary.save();

    return savedSalary;
  }

  async getAllSalaries() {
    return await Salary.find().populate('bankBook');
  }

  async getSalaryById(id) {
    return await Salary.findById(id).populate('bankBook');
  }

  async updateSalary(id, data) {
    const salary = await Salary.findById(id);
    if (!salary) throw new Error('Salary not found');

    Object.assign(salary, data);
    const updatedSalary = await salary.save();

    // Update the linked bank book transaction
    if (salary.bankBook) {
      const bankBookData = {
        amount: updatedSalary.netAmount, // Use netAmount
        description: `Salary payment to ${updatedSalary.employeeName} for ${updatedSalary.paymentPeriod}`,
        date: updatedSalary.date,
      };
      await BankBookService.updateBankBook(salary.bankBook, bankBookData);
    }

    return updatedSalary;
  }

  async deleteSalary(id) {
    const salary = await Salary.findById(id);
    if (!salary) throw new Error('Salary not found');

    if (salary.bankBook) {
      await BankBookService.deleteBankBook(salary.bankBook);
    }

    await salary.deleteOne();
    return { message: 'Salary deleted successfully' };
  }
}

module.exports = new SalaryService();