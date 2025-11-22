const express = require("express");
const router = express.Router();
const employeeController = require("../controller/employeeController");

// Get all employees
router.get("/getEmp", employeeController.getAllEmployees);

// Get employee by id
router.get("/getEmp/:id", employeeController.getEmployee);

// Add new employee
router.post("/addEmp", employeeController.addEmployee);

// Update employee
router.put("/updateEmp/:id", employeeController.updateEmployee);

// Delete employee
router.delete("/deleteEmp/:id", employeeController.deleteEmployee);

module.exports = router;
