
import React, { useState, useEffect } from 'react';
import Header from '../../components/Header.js';
import { FaEdit, FaTrash, FaPlus, FaChartPie } from 'react-icons/fa';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import '../../styles/finance/Incomes.css';
import { useAlert } from '../../context/AlertContext.js';

export default function Incomes() {
  const [incomes, setIncomes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState(null);
  const [editData, setEditData] = useState({
    category: '',
    amount: '',
    date: '',
    description: '',
    department: '',
    source: '',
    taxable: true,
  });

  const todayDate = new Date().toISOString().split('T')[0];

  const [addData, setAddData] = useState({
    category: '',
    amount: '',
    date: '',
    description: '',
    department: '',
    source: '',
    taxable: true,
  });
  const [editErrors, setEditErrors] = useState({});
  const [addErrors, setAddErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [showPieChart, setShowPieChart] = useState(false);
  const { showAlert } = useAlert();

  const departments = [
    { value: 'select', label: 'Select Department' },
    { value: 'HR', label: 'HR' },
    { value: 'Machines', label: 'Machines' },
    { value: 'Lands', label: 'Lands' },
    { value: 'Investor', label: 'Investor' },
  ];

  const categories = [
    { value: '', label: 'Select Category' },
    { value: 'deposit', label: 'Deposit' },
    { value: 'receipt', label: 'Receipt' },
    { value: 'refund', label: 'Refund' },
    { value: 'dividend', label: 'Dividend' },
    { value: 'investment', label: 'Investment' },
  ];

  const sources = [];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28EFF', '#FF4560'];

  useEffect(() => {
    const fetchIncomes = async () => {
      try {
        const response = await axios.get('http://localhost:5001/financial/incomes');
        setIncomes(response.data);
        showAlert('Income transactions loaded successfully', 'success');
      } catch (error) {
        console.error('Error fetching incomes:', error);
        setErrorMessage('Failed to fetch incomes. Please try again.');
        showAlert('Failed to load income transactions', 'error');
      }
    };
    fetchIncomes();
  }, []);

  const filteredIncomes = incomes.filter((income) => {
    const incomeDate = new Date(income.date);
    const matchesMonth = selectedMonth
      ? `${incomeDate.getFullYear()}-${String(incomeDate.getMonth() + 1).padStart(2, '0')}` === selectedMonth
      : true;
    const matchesSearch = searchTerm
      ? income.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        income.description.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    const matchesDepartment = selectedDepartment
      ? income.department === selectedDepartment
      : true;
    return matchesMonth && matchesSearch && matchesDepartment;
  });

  const totalIncome = filteredIncomes.reduce((sum, income) => sum + Number(income.amount), 0);

  const pieChartData = categories
    .slice(1)
    .map((category) => {
      const total = filteredIncomes
        .filter((income) => income.category === category.value)
        .reduce((sum, income) => sum + income.amount, 0);
      return { name: category.label, value: total };
    })
    .filter((data) => data.value > 0);

  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'category':
        if (!value) error = 'Category is required.';
        break;
      case 'amount':
        if (!value) {
          error = 'Amount is required.';
        } else if (!/^[1-9][0-9]*$/.test(value)) {
          error = 'Only positive integers are allowed (no leading 0).';
        } else if (value.length > 10) {
          error = 'Maximum 10 digits allowed.';
        }
        break;
      case 'date':
        if (!value) {
          error = 'Date is required.';
        } else {
          const selectedDate = new Date(value);
          const today = new Date();
          if (selectedDate > today) error = 'Date cannot be in the future.';
        }
        break;
      case 'description':
        if (!value) error = 'Description is required.';
        else if (value.length < 3) error = 'Description must be at least 3 characters long.';
        break;
      case 'department':
        if (!value || value === 'select') error = 'Department is required.';
        break;
      case 'source':
        if (!value) {
          error = 'Income Title is required.';
        } else if (!/^[A-Za-z\s]*$/.test(value)) {
          error = 'Only letters and spaces are allowed.';
        } else if (value.length > 30) {
          error = 'Maximum 30 characters allowed.';
        }
        break;
      default:
        break;
    }
    return error;
  };

  const validateForm = (formData, setErrors) => {
    const errors = {};
    Object.keys(formData).forEach(key => {
      if (key !== 'taxable') {
        const error = validateField(key, formData[key]);
        if (error) errors[key] = error;
      }
    });
    setErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
  
    // ===== Income Title Real-time Blocking =====
    if (name === 'source') {
      const isValid = /^[A-Za-z\s]*$/.test(newValue) && newValue.length <= 30;
      if (!isValid) {
        setAddErrors((prev) => ({
          ...prev,
          [name]: 'Only letters and spaces allowed. Max 30 characters.',
        }));
        return;
      } else {
        setAddErrors((prev) => ({
          ...prev,
          [name]: '',
        }));
      }
    }
  
    // ===== Transaction Amount Real-time Blocking =====
    if (name === 'amount') {
      // Block non-numeric input
      if (!/^[0-9]*$/.test(newValue)) {
        setAddErrors((prev) => ({
          ...prev,
          [name]: 'Only numbers allowed.',
        }));
        return;
      }

      // Disallow leading 0
      if (newValue.length > 1 && newValue.startsWith('0')) {
        setAddErrors((prev) => ({
          ...prev,
          [name]: 'Cannot start with 0.',
        }));
        return;
      }

      // Disallow 0
      if (newValue === '0') {
        setAddErrors((prev) => ({
          ...prev,
          [name]: 'Amount must be greater than 0.',
        }));
        return;
      }

      // Enforce 10-digit maximum
      if (newValue.length > 10) {
        setAddErrors((prev) => ({
          ...prev,
          [name]: 'Maximum 10 digits allowed.',
        }));
        return;
      }
    }
  
    setAddData((prevData) => ({
      ...prevData,
      [name]: newValue,
    }));
  
    const error = validateField(name, newValue);
    setAddErrors((prevErrors) => ({
      ...prevErrors,
      [name]: error,
    }));
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
  
    // Live blocking for 'source'
    if (name === 'source' && !/^[A-Za-z\s]{0,30}$/.test(newValue)) {
      setEditErrors((prev) => ({
        ...prev,
        [name]: 'Only letters and spaces allowed. Max 30 characters.',
      }));
      return;
    }
  
    // Live blocking for 'amount'
    if (name === 'amount') {
      // Block if input exceeds 10 digits or contains non-numeric characters
      if (newValue.length > 10 || !/^[0-9]*$/.test(newValue)) {
        setEditErrors((prev) => ({
          ...prev,
          [name]: 'Maximum 10 digits allowed. Only numbers.',
        }));
        return;
      }
      
      // Disallow leading 0 for multi-digit numbers
      if (newValue.length > 1 && newValue.startsWith('0')) {
        setEditErrors((prev) => ({
          ...prev,
          [name]: 'Cannot start with 0.',
        }));
        return;
      }
    }
  
    setEditData((prev) => ({ ...prev, [name]: newValue }));
    const error = validateField(name, newValue);
    setEditErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleTaxableChange = (e, formType) => {
    const value = e.target.value === 'true';
    if (formType === 'add') {
      setAddData(prev => ({ ...prev, taxable: value }));
    } else {
      setEditData(prev => ({ ...prev, taxable: value }));
    }
  };

  const handleEditOpen = (income) => {
    setSelectedIncome(income);
    const editData = {
      category: income.category || "",
      amount: income.amount || "",
      date: income.date ? new Date(income.date).toISOString().split("T")[0] : "",
      description: income.description || "",
      department: income.department || "",
      source: income.source || "",
      taxable: income.taxable ?? true,
    };
    setEditData(editData);
    setEditOpen(true);
  };

  const handleDeleteOpen = (income) => {
    setSelectedIncome(income);
    setDeleteOpen(true);
    setErrorMessage('');
  };

  const handleAddOpen = () => {
    setAddData({
      category: '',
      amount: '',
      date: '',
      description: '',
      department: '',
      source: '',
      taxable: true,
    });
    setAddOpen(true);
    setErrorMessage('');
  };

  const handleClose = () => {
    setEditOpen(false);
    setDeleteOpen(false);
    setAddOpen(false);
    setSelectedIncome(null);
    setErrorMessage('');
    setEditErrors({});
    setAddErrors({});
  };

  const handleEditSubmit = async () => {
    if (!validateForm(editData, setEditErrors)) {
      setErrorMessage('Please fill all required fields correctly.');
      return;
    }

    const updatedIncome = {
      category: editData.category,
      amount: Number(editData.amount),
      date: editData.date,
      description: editData.description,
      department: editData.department,
      source: editData.source,
      taxable: editData.taxable,
    };

    try {
      const response = await axios.put(
        `http://localhost:5001/financial/incomes/${selectedIncome._id}`,
        updatedIncome
      );
      setIncomes(prev =>
        prev.map(income => (income._id === selectedIncome._id ? response.data : income))
      );
      handleClose();
    } catch (error) {
      console.error('Error updating income:', error);
      setErrorMessage('Failed to update income: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(`http://localhost:5001/financial/incomes/${selectedIncome._id}`);
      setIncomes(prev => prev.filter(income => income._id !== selectedIncome._id));
      handleClose();
    } catch (error) {
      console.error('Error deleting income:', error);
      setErrorMessage('Failed to delete income: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleAddSubmit = async () => {
    if (!validateForm(addData, setAddErrors)) {
      setErrorMessage('Please fix the errors in the form.');
      return;
    }

    const newIncome = {
      category: addData.category,
      amount: Number(addData.amount),
      date: addData.date,
      description: addData.description,
      department: addData.department,
      source: addData.source,
      taxable: addData.taxable,
    };

    try {
      const response = await axios.post('http://localhost:5001/financial/incomes', newIncome);
      setIncomes((prev) => [...prev, response.data]);
      handleClose();
    } catch (error) {
      console.error('Error adding income:', error);
      setErrorMessage('Failed to add income: ' + (error.response?.data?.message || error.message));
    }
  };

  const toggleView = () => {
    setShowPieChart(!showPieChart);
  };

  const getMonthLabel = () => {
    if (!selectedMonth) return 'All Months';
    const [year, month] = selectedMonth.split('-');
    return new Date(year, month - 1).toLocaleString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <>
      <Header title="Incomes" subtitle="Income Management" />
      <div className="p-4 bg-light min-vh-100">
        {errorMessage && (
          <div className="alert alert-danger" role="alert">
            {errorMessage}
          </div>
        )}
        <div className="d-flex justify-content-center mb-4">
          <div className="p-3 rounded-3 shadow-sm income-txt" style={{ border: '1px solid #ddd', width: '100%' }}>
            <h4 className="mb-0 text-center">
              Total Income ({getMonthLabel()}): <span className="text-success">LKR {totalIncome.toLocaleString()}</span>
            </h4>
          </div>
        </div>
        <div className="d-flex justify-content-between mb-4 flex-wrap gap-2">
          <div className="d-flex gap-2 w-100">
            <input
              type="text"
              className="form-control search-input"
              placeholder="Search Incomes"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: '1' }}
            />
            <select
              className="form-select"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              style={{ flex: '1' }}
            >
              <option value="">All Departments</option>
              {departments.slice(1).map((department) => (
                <option key={department.value} value={department.value}>
                  {department.label}
                </option>
              ))}
            </select>
            <input
              type="month"
              className="form-control search-input"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              placeholder="Select Month (YYYY-MM)"
              style={{ flex: '1' }}
            />
          </div>
          <div className="d-flex gap-2">
            <button className="add-income-btn" onClick={handleAddOpen}>
              <FaPlus /> Add Income
            </button>
            <button className="add-income-btn" onClick={toggleView}>
              <FaChartPie /> {showPieChart ? 'View Table' : 'View Pie Chart'}
            </button>
          </div>
        </div>
        {showPieChart ? (
          <div className="bg-white p-4 rounded shadow mb-4 d-flex justify-content-center">
            {pieChartData.length > 0 ? (
              <PieChart width={500} height={300}>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `LKR ${value.toFixed(2)}`} />
                <Legend />
              </PieChart>
            ) : (
              <p>No income data available for the selected filters.</p>
            )}
          </div>
        ) : filteredIncomes.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-striped table-hover custom-table">
              <thead>
                <tr>
                  <th>Reference Number</th>
                  <th>Income Title</th>
                  <th>Amount (LKR)</th>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Department</th>
                  <th>Description</th>
                  <th className="text-center">Options</th>
                </tr>
              </thead>
              <tbody>
                {filteredIncomes.map((income) => (
                  <tr key={income._id}>
                    <td>{income.referenceNumber || 'N/A'}</td>
                    <td>{income.source}</td>
                    <td className="text-success fw-bold">LKR {income.amount}</td>
                    <td>{new Date(income.date).toLocaleDateString()}</td>
                    <td>{income.category}</td>
                    <td>{income.department}</td>
                    <td>{income.description}</td>
                    <td className="text-center">
                      <button
                        className="btn p-0 me-2 text-warning"
                        onClick={() => handleEditOpen(income)}
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="btn p-0 text-danger"
                        onClick={() => handleDeleteOpen(income)}
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <tr>
            <td colSpan="7" className="text-center py-4">
              No transactions found...
            </td>
          </tr>
        )}

        {editOpen && (
          <div className="popup-overlay">
            <div className="popup-content">
              <h3>Edit Income</h3>
              {errorMessage && (
                <div className="alert alert-danger" role="alert">
                  {errorMessage}
                </div>
              )}
              <div className="mb-3">
                <label className="form-label fw-semibold">Income Title</label>
                <input
                  type="text"
                  className={`form-control ${editErrors.source ? 'is-invalid' : ''}`}
                  name="source"
                  value={editData.source}
                  onChange={handleEditChange}
                  placeholder="Enter source"
                  autoComplete='off'
                />
                {editErrors.source && (
                  <div className="invalid-feedback">{editErrors.source}</div>
                )}
              </div>
              {/* <div className="mb-3">
                <label className="form-label fw-semibold">Transaction Amount (LKR)</label>
                <input
                  type="text"
                  className={`form-control ${editErrors.amount ? 'is-invalid' : ''}`}
                  name="amount"
                  value={editData.amount}
                  onChange={handleEditChange}
                  autoComplete='off'
                  onKeyDown={(e) => {
                    if (editData.amount.length >= 10 && 
                        e.key !== 'Backspace' && 
                        e.key !== 'Delete' && 
                        e.key !== 'ArrowLeft' && 
                        e.key !== 'ArrowRight') {
                      e.preventDefault();
                    }
                  }}
                />
                {editErrors.amount && (
                  <div className="invalid-feedback">{editErrors.amount}</div>
                )}
              </div> */}
              <div className="mb-3">
                <label className="form-label fw-semibold">Transaction Amount (LKR)</label>
                <input
                  type="text"
                  className={`form-control ${editErrors.amount ? 'is-invalid' : ''}`}
                  name="amount"
                  value={editData.amount}
                  onChange={handleEditChange}
                  autoComplete='off'
                  onKeyDown={(e) => {
                    if (editData.amount.length >= 10 && 
                        e.key !== 'Backspace' && 
                        e.key !== 'Delete' && 
                        e.key !== 'ArrowLeft' && 
                        e.key !== 'ArrowRight' && 
                        e.key !== 'Tab') {
                      e.preventDefault();
                    }
                    if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                      e.preventDefault();
                    }
                  }}
                />
                {editErrors.amount && (
                  <div className="invalid-feedback">{editErrors.amount}</div>
                )}
                {editData.amount.length >= 10 && !editErrors.amount && (
                  <div className="text-danger small mt-1">Maximum 10 digits reached</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Transaction Date</label>
                <input
                    type="date"
                    className={`form-control ${editErrors.date ? 'is-invalid' : ''}`}
                    name="date"
                    value={editData.date}
                    onChange={handleEditChange}
                    max={new Date().toISOString().split('T')[0]}
                  />
                {editErrors.date && (
                  <div className="invalid-feedback">{editErrors.date}</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Category</label>
                <select
                  className={`form-select ${editErrors.category ? 'is-invalid' : ''}`}
                  name="category"
                  value={editData.category}
                  onChange={handleEditChange}
                >
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
                {editErrors.category && (
                  <div className="invalid-feedback">{editErrors.category}</div>
                )}
              </div>
              
              <div className="mb-3">
                <label className="form-label fw-semibold">Description</label>
                <textarea
                  className={`form-control ${editErrors.description ? 'is-invalid' : ''}`}
                  name="description"
                  rows="3"
                  value={editData.description}
                  onChange={handleEditChange}
                />
                {editErrors.description && (
                  <div className="invalid-feedback">{editErrors.description}</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Department</label>
                <select
                  className={`form-select ${editErrors.department ? 'is-invalid' : ''}`}
                  name="department"
                  value={editData.department}
                  onChange={handleEditChange}
                >
                  {departments.map((department) => (
                    <option key={department.value} value={department.value}>
                      {department.label}
                    </option>
                  ))}
                </select>
                {editErrors.department && (
                  <div className="invalid-feedback">{editErrors.department}</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Taxable</label>
                <select
                  className="form-select"
                  name="taxable"
                  value={editData.taxable.toString()}
                  onChange={(e) => handleTaxableChange(e, 'edit')}
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={handleClose}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleEditSubmit}
                  disabled={Object.keys(editErrors).some((key) => editErrors[key])}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {deleteOpen && (
          <div className="popup-overlay">
            <div className="popup-content">
              <h3>Confirm Delete</h3>
              {errorMessage && (
                <div className="alert alert-danger" role="alert">
                  {errorMessage}
                </div>
              )}
              <p>Are you sure you want to delete the income "{selectedIncome?.category}"?</p>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={handleClose}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleDeleteConfirm}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {addOpen && (
          <div className="popup-overlay">
            <div className="popup-content">
              <h3>Add Income</h3>
              {errorMessage && (
                <div className="alert alert-danger" role="alert">
                  {errorMessage}
                </div>
              )}
              <div className="mb-3">
                <label className="form-label fw-semibold">Income Title</label>
                <input
                  type="text"
                  className={`form-control ${addErrors.source ? 'is-invalid' : ''}`}
                  name="source"
                  value={addData.source}
                  onChange={handleAddChange}
                  placeholder="Income Title"
                  autoComplete='off'
                />
                {addErrors.source && (
                  <div className="invalid-feedback">{addErrors.source}</div>
                )}
              </div>
              {/* <div className="mb-3">
                <label className="form-label fw-semibold">Transaction Amount (LKR)</label>
                <input
                  type="text"
                  className={`form-control ${addErrors.amount ? 'is-invalid' : ''}`}
                  name="amount"
                  value={addData.amount}
                  onChange={handleAddChange}
                  autoComplete='off'
                  onKeyDown={(e) => {
                    if (addData.amount.length >= 10 && 
                        e.key !== 'Backspace' && 
                        e.key !== 'Delete' && 
                        e.key !== 'ArrowLeft' && 
                        e.key !== 'ArrowRight') {
                      e.preventDefault();
                    }
                    if (e.key === '-' || e.key === 'e') e.preventDefault();
                  }}
                  placeholder="Transaction Amount"
                />
                {addErrors.amount && (
                  <div className="invalid-feedback">{addErrors.amount}</div>
                )}
              </div> */}
              <div className="mb-3">
                <label className="form-label fw-semibold">Transaction Amount (LKR)</label>
                <input
                  type="text"
                  className={`form-control ${addErrors.amount ? 'is-invalid' : ''}`}
                  name="amount"
                  value={addData.amount}
                  onChange={handleAddChange}
                  autoComplete='off'
                  onKeyDown={(e) => {
                    // Prevent typing if already at 10 digits (unless it's a control key)
                    if (addData.amount.length >= 10 && 
                        e.key !== 'Backspace' && 
                        e.key !== 'Delete' && 
                        e.key !== 'ArrowLeft' && 
                        e.key !== 'ArrowRight' && 
                        e.key !== 'Tab') {
                      e.preventDefault();
                    }
                    // Prevent negative numbers and scientific notation
                    if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                      e.preventDefault();
                    }
                  }}
                  placeholder="Transaction Amount"
                />
                {addErrors.amount && (
                  <div className="invalid-feedback">{addErrors.amount}</div>
                )}
                {addData.amount.length >= 10 && !addErrors.amount && (
                  <div className="text-danger small mt-1">Maximum 10 digits reached</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Transaction Date</label>
                <input
                    type="date"
                    className={`form-control ${addErrors.date ? 'is-invalid' : ''}`}
                    name="date"
                    value={addData.date}
                    onChange={handleAddChange}
                    max={todayDate}
                    autoComplete='off'
                  />
                  {addErrors.date && (
                    <div className="invalid-feedback">{addErrors.date}</div>
                  )} 
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Category</label>
                <select
                  className={`form-select ${addErrors.category ? 'is-invalid' : ''}`}
                  name="category"
                  value={addData.category}
                  onChange={handleAddChange}
                >
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
                {addErrors.category && (
                  <div className="invalid-feedback">{addErrors.category}</div>
                )}
              </div>
              
              <div className="mb-3">
                <label className="form-label fw-semibold">Description</label>
                <textarea
                  className={`form-control ${addErrors.description ? 'is-invalid' : ''}`}
                  name="description"
                  rows="3"
                  value={addData.description}
                  onChange={handleAddChange}
                  placeholder="Description"
                  autoComplete='off'
                />
                {addErrors.description && (
                  <div className="invalid-feedback">{addErrors.description}</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Department</label>
                <select
                  className={`form-select ${addErrors.department ? 'is-invalid' : ''}`}
                  name="department"
                  value={addData.department}
                  onChange={handleAddChange}
                >
                  {departments.map((department) => (
                    <option key={department.value} value={department.value}>
                      {department.label}
                    </option>
                  ))}
                </select>
                {addErrors.department && (
                  <div className="invalid-feedback">{addErrors.department}</div>
                )}
              </div>
              
              <div className="mb-3">
                <label className="form-label fw-semibold">Taxable</label>
                <select
                  className="form-select"
                  name="taxable"
                  value={addData.taxable.toString()}
                  onChange={(e) => handleTaxableChange(e, 'add')}
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={handleClose}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleAddSubmit}
                  disabled={Object.keys(addErrors).some((key) => addErrors[key])}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
