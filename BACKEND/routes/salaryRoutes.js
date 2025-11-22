const express = require("express");
const router = express.Router();
const salaryController = require("../controller/salaryHRController");

router.post("/addSalaryRecord", salaryController.createSalaryRecord);
router.get("/getSalaryRecords", salaryController.getSalaryRecords);
router.put("/updateSalaryRecord/:id", salaryController.updateSalaryRecord);
router.delete("/deleteSalaryRecord/:id", salaryController.deleteSalaryRecord);

module.exports = router;
