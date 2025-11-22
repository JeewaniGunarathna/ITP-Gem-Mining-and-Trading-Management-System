import React, { useState, useEffect } from "react";
import { useEmployee } from "../../context/EmployeeContext";
import { toast } from "react-toastify";
import jsPDF from 'jspdf';
import 'jspdf-autotable'; // 👉 this "extends" jsPDF with autoTable
import { Download, DollarSign, Calculator, Percent, Trash2, X, Calendar, User, CreditCard, Shield, FileMinus, Search } from 'lucide-react';
import Select from "react-select";
import axios from "axios";
import "../../styles/HR/salarymanagement.css"; // Import the CSS file

function SalaryModal({ employee, onClose, refetch }) {
  const [salaryData, setSalaryData] = useState({
    basicSalary: "",
    daysWorked: "",
    daysAbsent: "",
    allowances: "",
    bonusPercentage: "",
    tax: "",
    socialSecurity: "",
    otherDeductions: "",
  });

  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("salary");

  const validateForm = () => {
    const newErrors = {};
    if (!salaryData.basicSalary) newErrors.basicSalary = "Basic salary is required";
    if (salaryData.daysWorked && (salaryData.daysWorked < 0 || salaryData.daysWorked > 31))
      newErrors.daysWorked = "Must be between 0-31";
    if (salaryData.daysAbsent && (salaryData.daysAbsent < 0 || salaryData.daysAbsent > 31))
      newErrors.daysAbsent = "Must be between 0-31";
    if (
      salaryData.bonusPercentage &&
      (salaryData.bonusPercentage < 0 || salaryData.bonusPercentage > 100)
    )
      newErrors.bonusPercentage = "Must be between 0-100%";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const basicSalaryOptions = Array.from({ length: 20 }, (_, i) => ({
    value: (i + 1) * 20000,
    label: `LKR ${((i + 1) * 20000).toLocaleString("en-LK")}`,
  }));

  const calculateEPF = () => {
    const basic = parseFloat(salaryData.basicSalary) || 0;
    return Math.round(basic * 0.08); // Changed to 8% for employee contribution fix
  };

  const calculateETF = () => {
    const basic = parseFloat(salaryData.basicSalary) || 0;
    return Math.round(basic * 0.03); // 3% ETF
  };

  const calculateBonus = () => {
    const basic = parseFloat(salaryData.basicSalary) || 0;
    const bonusPct = parseFloat(salaryData.bonusPercentage) || 0;
    return Math.round(basic * (bonusPct / 100));
  };

  const calculateGrossSalary = () => {
    const basic = parseFloat(salaryData.basicSalary) || 0;
    const allowances = parseFloat(salaryData.allowances) || 0;
    const bonus = calculateBonus();
    return basic + allowances + bonus;
  };

  const calculateTotalDeductions = () => {
    const tax = parseFloat(salaryData.tax) || 0;
    const socialSecurity = parseFloat(salaryData.socialSecurity) || 0;
    const other = parseFloat(salaryData.otherDeductions) || 0;
    const epf = calculateEPF();
    const etf = calculateETF();
    return tax + socialSecurity + other + epf + etf;
  };

  const calculateNetSalary = () => {
    return calculateGrossSalary() - calculateTotalDeductions();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const salaryRecord = {
      employeeId: employee._id,
      employeeName: employee.fullName,
      ...salaryData,
      epf: calculateEPF(),
      etf: calculateETF(),
      bonusAmount: calculateBonus(),
      grossSalary: calculateGrossSalary(),
      totalDeductions: calculateTotalDeductions(),
      netSalary: calculateNetSalary(),
      date: new Date().toLocaleDateString("en-LK"),
      currency: "LKR",
    };

    try {
      const response = await axios.post("http://localhost:5001/salary/addSalaryRecord", salaryRecord);

      if (response.status === 201) {
        refetch();
        toast.success("Salary record added successfully!");
        onClose();
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Error saving salary record!");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSalaryData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <DollarSign className="h-6 w-6 mr-2 text-indigo-600" />
              <span className="text-indigo-700">Salary Details</span> - {employee.fullName}
            </h2>
            <p className="text-sm text-gray-500 mt-1 flex items-center">
              <User className="h-4 w-4 mr-1" />
              {employee.role} • {employee.contactNumber}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-1 rounded-full"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 flex">
          <button
            className={`px-6 py-3 text-sm font-medium ${
              activeTab === "salary"
                ? "text-indigo-600 border-b-2 border-indigo-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => setActiveTab("salary")}
          >
            Salary Details
          </button>
          <button
            className={`px-6 py-3 text-sm font-medium ${
              activeTab === "summary"
                ? "text-indigo-600 border-b-2 border-indigo-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => setActiveTab("summary")}
          >
            Payment Summary
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          <form onSubmit={handleSubmit} className="p-6">
            {activeTab === "salary" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Earnings Column */}
                <div className="space-y-6">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
                      <CreditCard className="h-5 w-5 mr-2" />
                      Earnings
                    </h3>

                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Basic Salary *
                      </label>
                      <Select
                        options={basicSalaryOptions}
                        onChange={(selected) =>
                          setSalaryData((prev) => ({
                            ...prev,
                            basicSalary: selected.value,
                          }))
                        }
                        placeholder="Select basic salary..."
                        className="react-select-container"
                        classNamePrefix="react-select"
                      />
                      {errors.basicSalary && (
                        <p className="mt-1 text-sm text-red-600">{errors.basicSalary}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Days Worked
                        </label>
                        <input
                          type="number"
                          name="daysWorked"
                          value={salaryData.daysWorked}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                          placeholder="0"
                          min="0"
                          max="31"
                        />
                        {errors.daysWorked && (
                          <p className="mt-1 text-sm text-red-600">{errors.daysWorked}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Days Absent
                        </label>
                        <input
                          type="number"
                          name="daysAbsent"
                          value={salaryData.daysAbsent}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                          placeholder="0"
                          min="0"
                          max="31"
                        />
                        {errors.daysAbsent && (
                          <p className="mt-1 text-sm text-red-600">{errors.daysAbsent}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Allowances
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-500">LKR</span>
                        <input
                          type="number"
                          name="allowances"
                          value={salaryData.allowances}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition pl-10"
                          placeholder="0"
                          min="0"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
                    <h3 className="text-lg font-semibold text-yellow-800 mb-4 flex items-center">
                      <Percent className="h-5 w-5 mr-2" />
                      Bonus
                    </h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Bonus Percentage
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          name="bonusPercentage"
                          value={salaryData.bonusPercentage}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition pr-10"
                          placeholder="0"
                          min="0"
                          max="100"
                        />
                        <Percent className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
                      </div>
                      {errors.bonusPercentage && (
                        <p className="mt-1 text-sm text-red-600">{errors.bonusPercentage}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Deductions Column */}
                <div className="space-y-6">
                  <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                    <h3 className="text-lg font-semibold text-red-800 mb-4 flex items-center">
                      <Shield className="h-5 w-5 mr-2" />
                      Statutory Deductions
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          EPF (8%)
                        </label>
                        <div className="px-4 py-2 bg-gray-100 rounded-lg text-gray-700 font-medium">
                          LKR {calculateEPF().toLocaleString("en-LK")}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          ETF (3%)
                        </label>
                        <div className="px-4 py-2 bg-gray-100 rounded-lg text-gray-700 font-medium">
                          LKR {calculateETF().toLocaleString("en-LK")}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                    <h3 className="text-lg font-semibold text-purple-800 mb-4 flex items-center">
                      <FileMinus className="h-5 w-5 mr-2" />
                      Other Deductions
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          PAYE Tax
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-gray-500">LKR</span>
                          <input
                            type="number"
                            name="tax"
                            value={salaryData.tax}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition pl-10"
                            placeholder="0"
                            min="0"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Social Security
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-gray-500">LKR</span>
                          <input
                            type="number"
                            name="socialSecurity"
                            value={salaryData.socialSecurity}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition pl-10"
                            placeholder="0"
                            min="0"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Other Deductions
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-gray-500">LKR</span>
                          <input
                            type="number"
                            name="otherDeductions"
                            value={salaryData.otherDeductions}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition pl-10"
                            placeholder="0"
                            min="0"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Salary Summary</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Earnings Summary */}
                  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <h4 className="text-lg font-medium text-blue-600 mb-4">Earnings</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Basic Salary:</span>
                        <span className="font-medium">
                          LKR {(parseFloat(salaryData.basicSalary) || 0).toLocaleString("en-LK")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Allowances:</span>
                        <span className="font-medium">
                          LKR {(parseFloat(salaryData.allowances) || 0).toLocaleString("en-LK")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          Bonus ({salaryData.bonusPercentage || 0}%):
                        </span>
                        <span className="font-medium">
                          LKR {calculateBonus().toLocaleString("en-LK")}
                        </span>
                      </div>
                      <div className="border-t border-gray-200 pt-2 mt-2">
                        <div className="flex justify-between font-semibold">
                          <span>Total Earnings:</span>
                          <span className="text-blue-600">
                            LKR {calculateGrossSalary().toLocaleString("en-LK")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Deductions Summary */}
                  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <h4 className="text-lg font-medium text-red-600 mb-4">Deductions</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">EPF (8%):</span>
                        <span className="font-medium">
                          LKR {calculateEPF().toLocaleString("en-LK")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">ETF (3%):</span>
                        <span className="font-medium">
                          LKR {calculateETF().toLocaleString("en-LK")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">PAYE Tax:</span>
                        <span className="font-medium">
                          LKR {(parseFloat(salaryData.tax) || 0).toLocaleString("en-LK")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Social Security:</span>
                        <span className="font-medium">
                          LKR {(parseFloat(salaryData.socialSecurity) || 0).toLocaleString("en-LK")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Other Deductions:</span>
                        <span className="font-medium">
                          LKR {(parseFloat(salaryData.otherDeductions) || 0).toLocaleString("en-LK")}
                        </span>
                      </div>
                      <div className="border-t border-gray-200 pt-2 mt-2">
                        <div className="flex justify-between font-semibold">
                          <span>Total Deductions:</span>
                          <span className="text-red-600">
                            LKR {calculateTotalDeductions().toLocaleString("en-LK")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Net Salary */}
                <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-lg border border-indigo-100 mt-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-lg font-semibold text-indigo-800">Net Salary</h4>
                      <p className="text-sm text-gray-600">Amount payable to employee</p>
                    </div>
                    <div className="text-2xl font-bold text-indigo-700">
                      LKR {calculateNetSalary().toLocaleString("en-LK")}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 flex justify-between items-center border-t border-gray-200 pt-6">
              <button
                type="button"
                onClick={() => (activeTab === "summary" ? setActiveTab("salary") : onClose())}
                className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition flex items-center"
              >
                <X className="h-5 w-5 mr-2" />
                {activeTab === "summary" ? "Back to Edit" : "Cancel"}
              </button>

              {activeTab === "salary" ? (
                <button
                  type="button"
                  onClick={() => setActiveTab("summary")}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center shadow-sm hover:shadow-md transition"
                >
                  Review Summary
                  <Calculator className="h-5 w-5 ml-2" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium flex items-center shadow-sm hover:shadow-md transition"
                >
                  Confirm & Submit
                  <DollarSign className="h-5 w-5 ml-2" />
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function SalaryManagement() {
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [salaryRecords, setSalaryRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchEmployees = async () => {
    try {
      const response = await axios.get("http://localhost:5001/employee/getEmp");
      setEmployees(response.data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchSalaryRecords = async () => {
    try {
      const response = await axios.get("http://localhost:5001/salary/getSalaryRecords");
      setSalaryRecords(response.data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalaryRecords();
  }, []);

  const handleAddPayment = (employee) => {
    setSelectedEmployee(employee);
  };

  const generatePDF = () => {
    const doc = new jsPDF();

    // Safety check
    if (!Array.isArray(salaryRecords)) {
      console.error("salaryRecords must be an array");
      return;
    }

    doc.setFontSize(20);
    doc.setTextColor(39, 84, 138);
    doc.text("CrystalCore Mining", 105, 20, { align: "center" });

    doc.setFontSize(16);
    doc.text("Salary Report (LKR)", 105, 30, { align: "center" });

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString("en-LK")}`, 20, 40);

    if (salaryRecords.length === 0) {
      doc.setFontSize(14);
      doc.setTextColor(150, 0, 0);
      doc.text("No salary records available.", 105, 60, { align: "center" });
    } else {
      const tableColumn = [
        "Employee",
        "Basic",
        "Bonus",
        "EPF",
        "ETF",
        "Gross",
        "Deductions",
        "Net",
        "Date",
      ];

      const tableRows = salaryRecords.map((record) => [
        record.employeeName,
        `LKR ${parseInt(record.basicSalary).toLocaleString("en-LK")}`,
        `${record.bonusPercentage || "0"}% / LKR ${parseInt(record.bonusAmount || 0).toLocaleString("en-LK")}`,
        `LKR ${parseInt(record.epf || 0).toLocaleString("en-LK")}`,
        `LKR ${parseInt(record.etf || 0).toLocaleString("en-LK")}`,
        `LKR ${parseInt(record.grossSalary).toLocaleString("en-LK")}`,
        `LKR ${parseInt(record.totalDeductions).toLocaleString("en-LK")}`,
        `LKR ${parseInt(record.netSalary).toLocaleString("en-LK")}`,
        record.date,
      ]);

      doc.autoTable({
        startY: 50,
        head: [tableColumn],
        body: tableRows,
        theme: "grid",
        headStyles: {
          fillColor: [39, 84, 138],
          textColor: 255,
          fontStyle: "bold",
        },
        margin: { top: 55 },
      });
    }

    doc.save(`salary-report-${new Date().toISOString().split("T")[0]}.pdf`);
  };


  const handleDeleteRecord = async (id) => {
    if (window.confirm("Are you sure you want to delete this salary record?")) {
      try {
        await axios.delete(`http://localhost:5001/salary/updateSalaryRecord/${id}`);
        await fetchSalaryRecords();
        toast.success("Salary record deleted successfully");
      } catch (error) {
        toast.error("Failed to delete salary record");
        console.error("Delete error:", error);
      }
    }
  };

  // Filter employees based on search term
  const filteredEmployees = employees.filter((employee) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      employee.fullName.toLowerCase().includes(searchLower) ||
      employee.role.toLowerCase().includes(searchLower) ||
      employee.contactNumber.toLowerCase().includes(searchLower) ||
      (employee.location && employee.location.toLowerCase().includes(searchLower))
    );
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Salary Management</h1>
          <p className="text-gray-600 mt-1">Process and manage employee payroll (LKR)</p>
        </div>
        {salaryRecords.length > 0 && (
          <button
            onClick={generatePDF}
            className="bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-lg flex items-center shadow-sm hover:shadow-md transition"
          >
            <Download className="h-5 w-5 mr-2" />
            Export PDF
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition"
            placeholder="Search employees by name, role, or contact..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((employee) => (
                  <tr key={employee._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img
                            className="h-10 w-10 rounded-full object-cover"
                            src={employee.profilePicture || "/placeholder.svg"}
                            alt={employee.fullName}
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{employee.fullName}</div>
                          <div className="text-sm text-gray-500">
                            {employee.location || "N/A"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 text-center">{employee.role}</div>
                      <div className="text-sm text-gray-500 text-center">
                        {employee.experienceYears || "0"} yrs
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 text-center">
                        {employee.contactNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleAddPayment(employee)}
                        className="text-primary hover:text-primary/80 px-3 py-1 rounded-md hover:bg-primary/10 transition"
                      >
                        Add Payment
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                    {searchTerm ? "No matching employees found" : "No employees available"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {salaryRecords.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Salary Records (LKR)</h2>
            <p className="text-sm text-gray-500">{salaryRecords.length} records found</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Basic
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bonus
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gross
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Deductions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Net
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {salaryRecords.map((record) => (
                  <tr key={record._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{record.employeeName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {parseInt(record.basicSalary).toLocaleString("en-LK")}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {record.bonusPercentage || "0"}% /{" "}
                        {parseInt(record.bonusAmount || 0).toLocaleString("en-LK")}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {parseInt(record.grossSalary).toLocaleString("en-LK")}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {parseInt(record.totalDeductions).toLocaleString("en-LK")}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-primary">
                        {parseInt(record.netSalary).toLocaleString("en-LK")}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{record.date}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleDeleteRecord(record._id)}
                        className="text-red-600 hover:text-red-800 p-1 rounded-full hover:bg-red-50 transition"
                        title="Delete record"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedEmployee && (
        <SalaryModal
          employee={selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
          refetch={fetchSalaryRecords}
        />
      )}
    </div>
  );
}

export default SalaryManagement;