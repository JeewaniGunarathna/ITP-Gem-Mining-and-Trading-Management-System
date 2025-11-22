


// src/PettyCash.js
import React, { useState, useEffect } from 'react';
import Header from '../../components/Header.js';
import { FaEdit, FaTrash, FaPlus, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import '../../styles/finance/expenses.css';
import { useAlert } from '../../context/AlertContext.js';

export default function PettyCash() {
  const [pettyCash, setPettyCash] = useState({ totalBalance: 0, transactions: [] });
  const [releaseData, setReleaseData] = useState({ amount: '', description: '' });
  const [editData, setEditData] = useState({ transactionId: '', amount: '', description: '' });
  const [releaseOpen, setReleaseOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [releaseErrors, setReleaseErrors] = useState({});
  const [editErrors, setEditErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState('');

  const { showAlert } = useAlert();

  useEffect(() => {
    fetchPettyCash();
  }, []);

  const todayDate = new Date().toISOString().split('T')[0];

  const fetchPettyCash = async () => {
    try {
      await axios.get('http://localhost:5001/financial/fetch-assign');
      const response = await axios.get('http://localhost:5001/financial/petty');
      setPettyCash(response.data);
      showAlert('Petty cash transactions loaded successfully', 'success');
    } catch (error) {
      console.error('Error fetching petty cash:', error);
      setErrorMessage('Failed to fetch petty cash. Please try again.');
      showAlert('Failed to load petty cash transactions', 'error');
    }
  };

  const validateField = (name, value) => {
    let error = '';
  
    switch (name) {
      case 'amount':
        if (!value) {
          error = 'Amount is required.';
        } else if (!/^[1-9]\d*$/.test(value)) {
          error = 'Only positive integers allowed (cannot start with 0).';
        } else if (Number(value) > pettyCash.totalBalance) {
          error = 'Amount exceeds current petty cash balance.';
        }
        break;
  
      case 'description':
        if (!value.trim()) {
          error = 'Description is required.';
        } else if (value.trim().length < 3) {
          error = 'Description must be at least 3 characters long.';
        }
        break;
  
      default:
        break;
    }
  
    return error;
  };
  
  const validateForm = (data, setErrors) => {
    const errors = {};
  
    Object.keys(data).forEach((key) => {
      const error = validateField(key, data[key]);
      if (error) errors[key] = error;
    });
  
    setErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  

  const handleReleaseChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
  
    // ===== Real-time blocking for amount =====
    if (name === 'amount') {
      // Block typing non-digits, leading 0, +, -, etc.
      if (!/^[1-9]\d*$/.test(newValue) && newValue !== '') {
        setReleaseErrors((prev) => ({
          ...prev,
          [name]: 'Only positive integers allowed (cannot start with 0).',
        }));
        return;
      }
  
      // Clear error if valid
      setReleaseErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  
    // ✅ Update state
    setReleaseData((prev) => ({
      ...prev,
      [name]: newValue,
    }));
  
    // ✅ Field-level validation
    const error = validateField(name, newValue);
    setReleaseErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };
  

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;
  
    // Real-time input blocking and validation for amount
    if (name === 'amount') {
      if (!/^[1-9][0-9]*$/.test(newValue) && newValue !== '') {
        setEditErrors((prev) => ({
          ...prev,
          [name]: 'Only positive integers allowed (no leading 0).',
        }));
        return;
      }
    }
  
    // Update the data
    setEditData((prev) => ({ ...prev, [name]: newValue }));
  
    // Run validation and update error
    const error = validateField(name, newValue);
    setEditErrors((prev) => ({ ...prev, [name]: error }));
  };
  

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleReleaseOpen = () => {
    setReleaseData({ amount: '', description: '' });
    setReleaseOpen(true);
    setErrorMessage('');
    setReleaseErrors({});
  };

  const handleEditOpen = (transaction) => {
    setEditData({
      transactionId: transaction._id,
      amount: transaction.amount,
      description: transaction.description,
      date: transaction.date ? transaction.date.slice(0, 10) : '', // format for input[type="date"]
      department: transaction.department || '',
      category: transaction.category || ''
    });
    setEditOpen(true);
    setErrorMessage('');
    setEditErrors({});
  };
  

  const handleDeleteOpen = (transaction) => {
    setSelectedTransaction(transaction);
    setDeleteOpen(true);
    setErrorMessage('');
  };

  const handleClose = () => {
    setReleaseOpen(false);
    setEditOpen(false);
    setDeleteOpen(false);
    setSelectedTransaction(null);
    setErrorMessage('');
    setReleaseErrors({});
    setEditErrors({});
  };

  const handleReleaseSubmit = async () => {
    if (!validateForm(releaseData, setReleaseErrors)) {
      setErrorMessage('Please fill in all required fields with valid data.');
      return;
    }

    if (Number(releaseData.amount) > pettyCash.totalBalance) {
      setErrorMessage('Amount exceeds current petty cash balance.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5001/financial/release', releaseData);
      setPettyCash(response.data);
      handleClose();
    } catch (error) {
      console.error('Error releasing cash:', error);
      setErrorMessage('Failed to release cash: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEditSubmit = async () => {
    if (!validateForm(editData, setEditErrors)) {
      setErrorMessage('Please fill in all required fields with valid data.');
      return;
    }
  
    try {
      const response = await axios.put(
        `http://localhost:5001/financial/transaction/${editData.transactionId}`,
        {
          amount: Number(editData.amount),
          description: editData.description,
          date: editData.date,
          department: editData.department,
          category: editData.category
        }
      );
  
      setPettyCash(response.data);  // Update transaction list
      handleClose();
    } catch (error) {
      console.error('Error updating transaction:', error);
      setErrorMessage('Failed to update transaction: ' + (error.response?.data?.message || error.message));
    }
  };
  

  const handleDeleteConfirm = async () => {
    try {
      const response = await axios.delete(
        `http://localhost:5001/financial/transaction/${selectedTransaction._id}`
      );
      setPettyCash(response.data);
      handleClose();
    } catch (error) {
      console.error('Error deleting transaction:', error);
      setErrorMessage('Failed to delete transaction: ' + (error.response?.data?.message || error.message));
    }
  };

  // Filter transactions based on search query
  const filteredTransactions = pettyCash.transactions.filter((transaction) =>
    transaction.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    transaction.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    transaction.amount.toString().includes(searchQuery)
  );

  return (
    <>
      <Header title="Petty Cash" subtitle="Petty Cash Management" />
      <div className="p-4 bg-light min-vh-100">
        {errorMessage && (
          <div className="alert alert-danger" role="alert">
            {errorMessage}
          </div>
        )}

        <div className="text-center mb-4">
          <div
            className="total-expenses-box"
            style={{
              backgroundColor: '#e3f2fd',
              borderRadius: '8px',
              padding: '16px',
              display: 'inline-block',
              margin: '0 auto',
              width: '100%',
            }}
          >
            <h4 style={{ color: 'black', margin: 0 }}>
              Current Petty Cash Balance: <span style={{ color: '#1976d2' }}>LKR {pettyCash.totalBalance.toLocaleString()}</span>
            </h4>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="search-bar" style={{ position: 'relative', width: '300px' }}>
            <FaSearch style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#6c757d' }} />
            <input
              type="text"
              className="form-control"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={handleSearchChange}
              style={{ paddingLeft: '35px' }}
            />
          </div>
          <button className="add-income-btn" onClick={handleReleaseOpen}>
            <FaPlus /> Release Cash
          </button>
        </div>

        <div className="expense-list">
          {filteredTransactions.length > 0 ? (
            filteredTransactions.map((transaction) => (
              <div className="expense-card" key={transaction._id}>
                <div className="expense-details">
                <h5 className="reference-number" style={{ color: '#1976d2' }}>{transaction.referenceNumber}</h5>
                <div>
                  <span>Amount:</span>
                  <span className="expense-amount">LKR {transaction.amount.toLocaleString()}</span>
                </div>
                <div>
                  <span>Date:</span>
                  <span className="expense-date">{new Date(transaction.date).toLocaleDateString()}</span>
                </div>
                <div>
                  <span>Department:</span>
                  <span>{transaction.department}</span>
                </div>
                <div>
                  <span>Category:</span>
                  <span>{transaction.category}</span>
                </div>
                <div>
                  <span>Description:</span>
                  <span>{transaction.description}</span>
                </div>
              </div>

                <div className="expense-actions">
                  <button className="edit-btn" onClick={() => handleEditOpen(transaction)}>
                    <FaEdit />
                  </button>
                  <button className="delete-btn" onClick={() => handleDeleteOpen(transaction)}>
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center">
              <p>No transactions found...</p>
            </div>
          )}
        </div>

        {releaseOpen && (
          <div className="popup-overlay">
            <div className="popup-content">
              <h3>Release Petty Cash</h3>
              <h6 style={{ color: 'black', margin: 0 }}>
                Current Petty Cash Balance: <span style={{ color: '#1976d2' }}>LKR {pettyCash.totalBalance.toLocaleString()}</span>
              </h6>
              {errorMessage && (
                <div className="alert alert-danger" role="alert">
                  {errorMessage}
                </div>
              )}
              <div className="form-container">
                <div className="mb-3">
                  <label className="form-label">Amount (LKR)</label>
                  <input
                    type="text"
                    name="amount"
                    className={`form-control ${releaseErrors.amount ? 'is-invalid' : ''}`}
                    value={releaseData.amount}
                    onChange={handleReleaseChange}
                    autoComplete='off'
                    onKeyDown={(e) => {
                      // Block e.key if it's not a digit
                      const invalidKeys = ['-', '+', '.', 'e'];
                      if (invalidKeys.includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    placeholder="Enter amount"
                  />

                  {releaseErrors.amount && (
                    <div className="invalid-feedback">{releaseErrors.amount}</div>
                  )}
                </div>
                <div className="mb-3">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    max={todayDate}
                    className={`form-control ${releaseErrors.date ? 'is-invalid' : ''}`}
                    name="date"
                    value={releaseData.date}
                    onChange={handleReleaseChange}
                  />
                  {releaseErrors.date && (
                    <div className="invalid-feedback">{releaseErrors.date}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Department</label>
                  <select
                    className={`form-control ${releaseErrors.department ? 'is-invalid' : ''}`}
                    name="department"
                    value={releaseData.department}
                    onChange={handleReleaseChange}
                  >
                    <option value="">Select Department</option>
                    <option value="HR">HR</option>
                    <option value="Land">Land</option>
                    <option value="Investor">Investor</option>
                    <option value="Machine">Machine</option>
                  </select>
                  {releaseErrors.department && (
                    <div className="invalid-feedback">{releaseErrors.department}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Category</label>
                  <select
                    className={`form-control ${releaseErrors.category ? 'is-invalid' : ''}`}
                    name="category"
                    value={releaseData.category}
                    onChange={handleReleaseChange}
                  >
                    <option value="">Select Category</option>
                    <option value="Travel">Travel</option>
                    <option value="Photo Copy">Photo Copy</option>
                    <option value="Office Supplier">Office Supplier</option>
                    <option value="Postage">Postage</option>
                    <option value="Minor Repairs">Minor Repairs</option>
                  </select>
                  {releaseErrors.category && (
                    <div className="invalid-feedback">{releaseErrors.category}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className={`form-control ${releaseErrors.description ? 'is-invalid' : ''}`}
                    name="description"
                    rows="3"
                    value={releaseData.description}
                    onChange={handleReleaseChange}
                  />
                  {releaseErrors.description && (
                    <div className="invalid-feedback">{releaseErrors.description}</div>
                  )}
                </div>
              </div>
              <div className="button-container d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={handleClose}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleReleaseSubmit}
                  disabled={Object.keys(releaseErrors).some((key) => releaseErrors[key])}
                >
                  Release
                </button>
              </div>
            </div>
          </div>
        )}

          {editOpen && (
            <div className="popup-overlay">
              <div className="popup-content">
                <h3>Edit Transaction</h3>
                <h6 style={{ color: 'black', margin: 0 }}>
                  Current Petty Cash Balance: <span style={{ color: '#1976d2' }}>LKR {pettyCash.totalBalance.toLocaleString()}</span>
                </h6>

                {errorMessage && (
                  <div className="alert alert-danger" role="alert">
                    {errorMessage}
                  </div>
                )}

                {/* Amount */}
                <div className="mb-3">
                  <label className="form-label">Amount (LKR)</label>
                  <input
                    type="text"
                    className={`form-control ${editErrors.amount ? 'is-invalid' : ''}`}
                    name="amount"
                    min="0"
                    step="1"
                    value={editData.amount}
                    onChange={handleEditChange}
                    autoComplete='off'
                  />
                  {editErrors.amount && (
                    <div className="invalid-feedback">{editErrors.amount}</div>
                  )}
                </div>

                {/* Description */}
                <div className="mb-3">
                  <label className="form-label">Description</label>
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

                {/* Date */}
                <div className="mb-3">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className={`form-control ${editErrors.date ? 'is-invalid' : ''}`}
                    name="date"
                    value={editData.date}
                    onChange={handleEditChange}
                    max={new Date().toISOString().split('T')[0]} // 👈 This line blocks future dates
                  />

                  {editErrors.date && (
                    <div className="invalid-feedback">{editErrors.date}</div>
                  )}
                </div>

                {/* Department */}
                <div className="mb-3">
                  <label className="form-label">Department</label>
                  <select
                    className={`form-control ${editErrors.department ? 'is-invalid' : ''}`}
                    name="department"
                    value={editData.department}
                    onChange={handleEditChange}
                  >
                    <option value="">Select Department</option>
                    <option value="HR">HR</option>
                    <option value="Land">Land</option>
                    <option value="Investor">Investor</option>
                    <option value="Machine">Machine</option>
                  </select>
                  {editErrors.department && (
                    <div className="invalid-feedback">{editErrors.department}</div>
                  )}
                </div>

                {/* Category */}
                <div className="mb-3">
                  <label className="form-label">Category</label>
                  <select
                    className={`form-control ${editErrors.category ? 'is-invalid' : ''}`}
                    name="category"
                    value={editData.category}
                    onChange={handleEditChange}
                  >
                    <option value="">Select Category</option>
                    <option value="Travel">Travel</option>
                    <option value="Photo Copy">Photo Copy</option>
                    <option value="Office Supplier">Office Supplier</option>
                    <option value="Postage">Postage</option>
                    <option value="Minor Repairs">Minor Repairs</option>
                  </select>
                  {editErrors.category && (
                    <div className="invalid-feedback">{editErrors.category}</div>
                  )}
                </div>

                {/* Buttons */}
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
              <p>Are you sure you want to delete this transaction?</p>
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
      </div>
    </>
  );
}