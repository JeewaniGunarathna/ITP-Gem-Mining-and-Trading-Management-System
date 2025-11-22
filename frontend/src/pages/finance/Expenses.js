
import React, { useState, useEffect } from 'react';
import Header from '../../components/Header.js';
import { FaEdit, FaTrash, FaPlus, FaUsers, FaIndustry, FaGlobeAmericas, FaChartLine, FaChartPie } from 'react-icons/fa';
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import '../../styles/finance/expenses.css';
import { useNavigate } from 'react-router-dom';
import { useAlert } from '../../context/AlertContext.js';

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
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
  const navigate = useNavigate();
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
    { value: 'withdrawal', label: 'Withdrawal' },
    { value: 'payment', label: 'Salary' },
    { value: 'fee', label: 'Fee' },
    { value: 'taxes', label: 'Taxes' },
    { value: 'insurance', label: 'Insurance' },
    { value: 'principal', label: 'Principal' },
    { value: 'interest', label: 'Interest' },
    { value: 'transfer', label: 'Transfer' },
    { value: 'loan', label: 'Loan' },
    { value: 'petty cash', label: 'Petty Cash' },
  ];

  // -- display helpers --
  const displayCategory = (cat) => (cat === 'payment' ? 'Salary' : cat);


  const departmentIcons = {
    'HR': <FaUsers />,
    'Machines': <FaIndustry />,
    'Lands': <FaGlobeAmericas />,
    'Investor': <FaChartLine />,
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28EFF', '#FF4560', '#FF6347', '#6A5ACD'];

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await axios.get('http://localhost:5001/financial/expenses');
        setExpenses(response.data);
        showAlert('Expense transactions loaded successfully', 'success');
      } catch (error) {
        console.error('Error fetching expenses:', error);
        setErrorMessage('Failed to fetch expenses. Please try again.');
        showAlert('Failed to load expense transactions', 'error');
      }
    };
    fetchExpenses();
  }, []);

  const filteredExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.date);
    const matchesMonth = selectedMonth
      ? `${expenseDate.getFullYear()}-${String(expenseDate.getMonth() + 1).padStart(2, '0')}` === selectedMonth
      : true;
    const matchesSearch = searchTerm
      ? expense.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.description.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    const matchesDepartment = selectedDepartment
      ? expense.department === selectedDepartment
      : true;
    return matchesMonth && matchesSearch && matchesDepartment;
  });

  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

  const pieChartData = categories
    .slice(1)
    .map((category) => {
      const total = filteredExpenses
        .filter((expense) => expense.category === category.value)
        .reduce((sum, expense) => sum + expense.amount, 0);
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
          error = 'Expense Title is required.';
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
  
    // ===== Expense Title Real-time Blocking =====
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

  const handleEditOpen = (expense) => {
    setSelectedExpense(expense);
    const editData = {
      category: expense.category || "",
      amount: expense.amount || "",
      date: expense.date ? new Date(expense.date).toISOString().split("T")[0] : "",
      description: expense.description || "",
      department: expense.department || "",
      source: expense.source || "",
      taxable: expense.taxable ?? true,
    };
    setEditData(editData);
    setEditOpen(true);
  };

  const handleDeleteOpen = (expense) => {
    setSelectedExpense(expense);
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
    setSelectedExpense(null);
    setErrorMessage('');
    setEditErrors({});
    setAddErrors({});
  };

  const handleEditSubmit = async () => {
    if (!validateForm(editData, setEditErrors)) {
      setErrorMessage('Please fill all required fields correctly.');
      return;
    }

    const updatedExpense = {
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
        `http://localhost:5001/financial/expenses/${selectedExpense._id}`,
        updatedExpense
      );
      setExpenses(prev =>
        prev.map(expense => (expense._id === selectedExpense._id ? response.data : expense))
      );
      handleClose();
    } catch (error) {
      console.error('Error updating expense:', error);
      setErrorMessage('Failed to update expense: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(`http://localhost:5001/financial/expenses/${selectedExpense._id}`);
      setExpenses(prev => prev.filter(expense => expense._id !== selectedExpense._id));
      handleClose();
    } catch (error) {
      console.error('Error deleting expense:', error);
      setErrorMessage('Failed to delete expense: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleAddSubmit = async () => {
    if (!validateForm(addData, setAddErrors)) {
      setErrorMessage('Please fix the errors in the form.');
      return;
    }

    const newExpense = {
      category: addData.category,
      amount: Number(addData.amount),
      date: addData.date,
      description: addData.description,
      department: addData.department,
      source: addData.source,
      taxable: addData.taxable,
    };

    try {
      const response = await axios.post('http://localhost:5001/financial/expenses', newExpense);
      setExpenses((prev) => [...prev, response.data]);
      handleClose();
    } catch (error) {
      console.error('Error adding expense:', error);
      setErrorMessage('Failed to add expense: ' + (error.response?.data?.message || error.message));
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
      <Header title="Expenses" subtitle="Expenses Management" />
      <div className="p-4 bg-light min-vh-100">
        {errorMessage && (
          <div className="alert alert-danger" role="alert">
            {errorMessage}
          </div>
        )}

        <div className="text-center mb-4">
          <div className="total-expenses-box" style={{
            backgroundColor: '#ffebee',
            borderRadius: '8px',
            padding: '16px',
            display: 'inline-block',
            margin: '0 auto',
            width: '100%',
          }}>
            <h4 style={{ color: 'black', margin: 0 }}>
              Total Expenses ({getMonthLabel()}): <span style={{ color: '#c62828' }}>LKR {totalExpenses.toLocaleString()}</span>
            </h4>
          </div>
        </div>

        <div className="d-flex justify-content-between mb-4 flex-wrap gap-2">
          <div className="d-flex gap-2 w-100">
            <input
              type="text"
              className="form-control search-input"
              placeholder="Search Expenses"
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
              <FaPlus /> Add Expense
            </button>
            <button className="add-income-btn" onClick={toggleView}>
              <FaChartPie /> {showPieChart ? 'View Cards' : 'View Pie Chart'}
            </button>
            <button className="add-income-btn" onClick={() => { navigate('/piti') }}>
              <FaArrowUpRightFromSquare /> PITI Expenses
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
              <p>No expense data available for the selected filters.</p>
            )}
          </div>
        ) : filteredExpenses.length > 0 ? (
          <div className="expense-list">
            {filteredExpenses.map((expense) => (
              <div className="expense-card" key={expense._id}>
                <div className='department-iconBG'>
                  <span className="department-icon">
                    {departmentIcons[expense.department]}
                  </span>
                </div>
                <div className="expense-details">
                  <div className="reference-number-top">
                    <span>Reference Number:</span>
                    <span>{expense.referenceNumber || 'N/A'}</span>
                  </div>
                  <div>
                    <span>Category:</span>
                    {/* <span className="expense-title">{expense.category}</span> */}
                    <span className="expense-title">{displayCategory(expense.category)}</span>
                  </div>
                  <div>
                    <span>Amount:</span>
                    <span className="expense-amount">LKR {expense.amount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span>Date:</span>
                    <span className="expense-date">{new Date(expense.date).toLocaleDateString()}</span>
                  </div>
                  <div className="expense-department">
                    <span>Department:</span>
                    <span>{expense.department}</span>
                  </div>
                  <div>
                    <span>Description:</span>
                    <span>{expense.description}</span>
                  </div>
                  <div>
                    <span>Source:</span>
                    <span>{expense.source || 'N/A'}</span>
                  </div>
                  <div>
                    <span>Taxable:</span>
                    <span>{expense.taxable ? 'Yes' : 'No'}</span>
                  </div>
                </div>
                <div className="expense-actions">
                  <button
                    className="edit-btn"
                    onClick={() => handleEditOpen(expense)}
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteOpen(expense)}
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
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
              <h3>Edit Expense</h3>
              {errorMessage && (
                <div className="alert alert-danger" role="alert">
                  {errorMessage}
                </div>
              )}
              <div className="mb-3">
                <label className="form-label fw-semibold">Expense Title</label>
                <input
                  type="text"
                  className={`form-control ${editErrors.source ? 'is-invalid' : ''}`}
                  name="source"
                  value={editData.source}
                  onChange={handleEditChange}
                  placeholder="Expense Title"
                  autoComplete='off'
                />
                {editErrors.source && (
                  <div className="invalid-feedback">{editErrors.source}</div>
                )}
              </div>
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
                  max={todayDate}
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
              <p>Are you sure you want to delete the expense "{selectedExpense?.category}"?</p>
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
              <h3>Add Expense</h3>
              {errorMessage && (
                <div className="alert alert-danger" role="alert">
                  {errorMessage}
                </div>
              )}
              <div className="mb-3">
                <label className="form-label fw-semibold">Expense Title</label>
                <input
                  type="text"
                  className={`form-control ${addErrors.source ? 'is-invalid' : ''}`}
                  name="source"
                  value={addData.source}
                  onChange={handleAddChange}
                  placeholder="Expense Title"
                  autoComplete='off'
                />
                {addErrors.source && (
                  <div className="invalid-feedback">{addErrors.source}</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Transaction Amount (LKR)</label>
                <input
                  type="text"
                  className={`form-control ${addErrors.amount ? 'is-invalid' : ''}`}
                  name="amount"
                  value={addData.amount}
                  onChange={handleAddChange}
                  placeholder="Transaction Amount"
                  autoComplete='off'
                  onKeyDown={(e) => {
                    if (addData.amount.length >= 10 && 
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