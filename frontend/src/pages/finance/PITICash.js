import React, { useState, useEffect } from 'react';
import Header from '../../components/Header.js';
import { FaEye, FaChartPie, FaTable } from 'react-icons/fa';
import { useAlert } from '../../context/AlertContext.js';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import '../../styles/finance/Common.css';

export default function PITICash() {
  const [pitiExpenses, setPitiExpenses] = useState([]);
  const [pitiCash, setPitiCash] = useState(0);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [showPieChart, setShowPieChart] = useState(false);
  const { showAlert } = useAlert();

  const categories = [
    { value: 'principal', label: 'Principal' },
    { value: 'interest', label: 'Interest' },
    { value: 'taxes', label: 'Taxes' },
    { value: 'insurance', label: 'Insurance' },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  const fetchPITIExpenses = async (month) => {
    try {
      const response = await fetch('http://localhost:5001/financial/piti-expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(month ? { month } : {}),
      });
      if (!response.ok) throw new Error('Failed to fetch PITI expenses');
      const data = await response.json();
      setPitiExpenses(data.expenses || []);
      showAlert('PITI expenses loaded successfully', 'success');
    } catch (error) {
      showAlert('Failed to load PITI expenses', 'error');
    }
  };

  const fetchPITICash = async (month) => {
    try {
      const response = await fetch('http://localhost:5001/financial/piti-cash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(month ? { month } : {}),
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch PITI cash: ${response.statusText}`);
      }
      const data = await response.json();
      setPitiCash(Number(data.pitiCash) || 0);
      showAlert('PITI cash loaded successfully', 'success');
    } catch (error) {
      showAlert('Failed to load PITI cash', 'error');
      setPitiCash(0);
    }
  };

  useEffect(() => {
    const currentMonth = getCurrentMonth();
    setSelectedMonth(currentMonth);
    fetchPITIExpenses(currentMonth);
    fetchPITICash(currentMonth);
  }, []);

  const handleMonthChange = (e) => {
    const month = e.target.value;
    setSelectedMonth(month);
    if (month) {
      fetchPITIExpenses(month);
      fetchPITICash(month);
    } else {
      fetchPITIExpenses();
      fetchPITICash();
    }
  };

  const handleViewOpen = (expense) => {
    setSelectedExpense(expense);
    setViewOpen(true);
  };

  const handleClose = () => {
    setViewOpen(false);
    setSelectedExpense(null);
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

  const pieChartData = categories
    .map((category) => {
      const total = pitiExpenses
        .filter((expense) => expense.category === category.value)
        .reduce((sum, expense) => sum + expense.amount, 0);
      return { name: category.label, value: total };
    })
    .filter((data) => data.value > 0);

  return (
    <>
      <Header title="PITI Expenses" subtitle="PITI Expense Management" />
      <div className="p-4 bg-light min-vh-100">
        <div className="d-flex justify-content-between mb-4 flex-wrap gap-2 align-items-center">
          <input
            type="month"
            className="form-control w-50 search-input"
            value={selectedMonth}
            onChange={handleMonthChange}
            placeholder="Select Month (YYYY-MM)"
            style={{ height: '50px' }}
          />
          <button className="add-income-btn" onClick={toggleView} style={{ height: '50px' }}>
            {showPieChart ? <><FaTable /> View Table</> : <><FaChartPie /> View Pie Chart</>}
          </button>
          <div className="d-flex gap-2 align-items-center">
            <div style={{
              backgroundColor: '#ffebee',
              borderRadius: '8px',
              padding: '12px',
              display: 'inline-block',
            }}>
              <h4 style={{ color: 'black', margin: 0 }}>
                PITI Cash ({getMonthLabel()}):{' '}
                <span style={{ color: '#c62828' }}>
                  {pitiCash.toLocaleString('en-LK', { style: 'currency', currency: 'LKR' })}
                </span>
              </h4>
            </div>
            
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
              <p>No PITI expense data available for the selected month.</p>
            )}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover custom-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th className="text-end">Amount (LKR)</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th className="text-center">Options</th>
                </tr>
              </thead>
              <tbody>
                {pitiExpenses.map((expense) => (
                  <tr key={expense._id}>
                    <td>{expense.description}</td>
                    <td className="text-end">
                      {expense.amount.toLocaleString('en-LK', { style: 'currency', currency: 'LKR' })}
                    </td>
                    <td>{expense.category}</td>
                    <td>{expense.date.substring(0, 10)}</td>
                    <td className="text-center">
                      <button
                        className="btn p-0 text-primary"
                        onClick={() => handleViewOpen(expense)}
                      >
                        <FaEye />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {viewOpen && (
          <div className="popup-overlay">
            <div className="popup-content">
              <h3>View PITI Expense</h3>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-control"
                  value={selectedExpense?.description || ''}
                  readOnly
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Amount (LKR)</label>
                <input
                  type="text"
                  className="form-control"
                  value={
                    selectedExpense?.amount.toLocaleString('en-LK', {
                      style: 'currency',
                      currency: 'LKR',
                    }) || ''
                  }
                  readOnly
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Category</label>
                <input
                  type="text"
                  className="form-control"
                  value={selectedExpense?.category || ''}
                  readOnly
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Department</label>
                <input
                  type="text"
                  className="form-control"
                  value={selectedExpense?.department || ''}
                  readOnly
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Type</label>
                <input
                  type="text"
                  className="form-control"
                  value={selectedExpense?.type || ''}
                  readOnly
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Date</label>
                <input
                  type="text"
                  className="form-control"
                  value={selectedExpense?.date.substring(0, 10) || ''}
                  readOnly
                />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={handleClose}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}