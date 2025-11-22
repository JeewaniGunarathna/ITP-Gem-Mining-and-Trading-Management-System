const SalaryService = require('../services/salaryService');

const salaryController = {
  createSalary: async (req, res) => {
    try {
      const salary = await SalaryService.createSalary(req.body);
      res.status(201).json(salary);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  getAllSalaries: async (req, res) => {
    try {
      const salaries = await SalaryService.getAllSalaries();
      res.status(200).json(salaries);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  getSalaryById: async (req, res) => {
    try {
      const salary = await SalaryService.getSalaryById(req.params.id);
      if (!salary) return res.status(404).json({ error: 'Salary not found' });
      res.status(200).json(salary);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  updateSalary: async (req, res) => {
    try {
      const salary = await SalaryService.updateSalary(req.params.id, req.body);
      res.status(200).json(salary);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  deleteSalary: async (req, res) => {
    try {
      const result = await SalaryService.deleteSalary(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
};

module.exports = salaryController;