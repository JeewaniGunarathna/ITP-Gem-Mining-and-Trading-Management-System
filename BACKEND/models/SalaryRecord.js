const mongoose = require("mongoose");

const salaryRecordSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    employeeName: {
      type: String,
      required: true,
    },
    basicSalary: {
      type: Number,
      required: true,
    },
    daysWorked: {
      type: Number,
      required: true,
    },
    daysAbsent: {
      type: Number,
      required: true,
    },
    allowances: {
      type: Number,
      default: 0,
    },
    bonusPercentage: {
      type: Number,
      default: 0,
    },
    bonusAmount: {
      type: Number,
      default: 0,
    },
    epf: {
      type: Number,
      default: 0,
    },
    etf: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    socialSecurity: {
      type: Number,
      default: 0,
    },
    otherDeductions: {
      type: Number,
      default: 0,
    },
    grossSalary: {
      type: Number,
      required: true,
    },
    totalDeductions: {
      type: Number,
      required: true,
    },
    netSalary: {
      type: Number,
      required: true,
    },
    date: {
      type: String,
      default: () => new Date().toLocaleDateString("en-LK"),
    },
    currency: {
      type: String,
      default: "LKR",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SalaryRecord", salaryRecordSchema);
