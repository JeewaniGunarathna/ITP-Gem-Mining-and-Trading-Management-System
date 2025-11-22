import React, { useState, useEffect } from 'react';
import Header from '../../components/Header.js';
import { FaEdit, FaTrash, FaPlus, FaDownload } from 'react-icons/fa';
import { FiDownload } from "react-icons/fi";
import { useAlert } from '../../context/AlertContext.js';
import '../../styles/finance/Common.css';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Salary() {
  const [salaries, setSalaries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selectedSalary, setSelectedSalary] = useState(null);
  const [editData, setEditData] = useState({
    employeeName: '', paymentMethod: '', basePay: '', allowances: '', bonus: '', overtimePay: '', paymentPeriod: '', notes: ''
  });
  const [addData, setAddData] = useState({
    employeeName: '', paymentMethod: '', basePay: '', allowances: '', bonus: '', overtimePay: '', paymentPeriod: '', notes: ''
  });
  const [editErrors, setEditErrors] = useState({});
  const [addErrors, setAddErrors] = useState({});

  const { showAlert } = useAlert();

  const paymentMethods = [
    { value: '', label: 'Select Payment Method' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'cash', label: 'Cash' },
    { value: 'cheque', label: 'Cheque' },
    { value: 'online_transaction', label: 'Online Transaction' },
  ];

  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'employeeName':
        if (!value) error = 'Employee name is required';
        else if (!/^[A-Za-z\s]+$/.test(value)) error = 'Only letters and spaces allowed';
        break;
      case 'paymentMethod':
        if (!value) error = 'Payment method is required';
        break;
      case 'basePay':
        if (!value) error = 'Base pay is required';
        else if (isNaN(value) || Number(value) <= 0) error = 'Must be a positive number';
        break;
      case 'allowances':
        if (value && (isNaN(value) || Number(value) < 0)) error = 'Must be a non-negative number';
        break;
      case 'bonus':
        if (value && (isNaN(value) || Number(value) < 0)) error = 'Must be a non-negative number';
        break;
      case 'overtimePay':
        if (value && (isNaN(value) || Number(value) < 0)) error = 'Must be a non-negative number';
        break;
      case 'paymentPeriod':
        if (!value) error = 'Payment period is required';
        break;
      default:
        break;
    }
    return error;
  };

  const validateForm = (data) => {
    const errors = {};
    Object.keys(data).forEach((key) => {
      const error = validateField(key, data[key]);
      if (error) errors[key] = error;
    });
    return errors;
  };

  const handleInputChange = (setter, errorsSetter, field, value, data) => {
    const newData = { ...data, [field]: value };
    setter(newData);
    const error = validateField(field, value);
    errorsSetter((prev) => ({
      ...prev,
      [field]: error,
    }));
  };

  const generateIndividualPDF = (salary) => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setTextColor(0, 102, 204);
    doc.setFont("helvetica", "bold");
    doc.text("Crystal Core", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Salary Report for ${salary.employeeName}`, 105, 30, { align: "center" });

    doc.setDrawColor(0, 102, 204);
    doc.line(20, 35, 190, 35);

    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.text(`Employee Name: ${salary.employeeName}`, 20, 50);
    doc.text(`Payment Method: ${paymentMethods.find(m => m.value === salary.paymentMethod)?.label || salary.paymentMethod}`, 20, 60);
    doc.text(`Base Pay: ${salary.basePay.toLocaleString('en-LK', { style: 'currency', currency: 'LKR' })}`, 20, 70);
    doc.text(`Allowances: ${salary.allowances.toLocaleString('en-LK', { style: 'currency', currency: 'LKR' })}`, 20, 80);
    doc.text(`Bonus: ${salary.bonus.toLocaleString('en-LK', { style: 'currency', currency: 'LKR' })}`, 20, 90);
    doc.text(`Overtime Pay: ${salary.overtimePay.toLocaleString('en-LK', { style: 'currency', currency: 'LKR' })}`, 20, 100);
    doc.text(`Payment Period: ${salary.paymentPeriod}`, 20, 110);
    doc.text(`Notes: ${salary.notes || 'N/A'}`, 20, 120);
    doc.text(`Net Amount: ${salary.netAmount.toLocaleString('en-LK', { style: 'currency', currency: 'LKR' })}`, 20, 130);

    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, doc.internal.pageSize.height - 10);

    doc.save(`Salary_Report_${salary.employeeName}_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const generatePDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setTextColor(0, 102, 204);
    doc.setFont("helvetica", "bold");
    doc.text("Crystal Core", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text("Salary Report", 105, 30, { align: "center" });

    doc.setDrawColor(0, 102, 204);
    doc.line(20, 35, 190, 35);

    const tableData = filteredSalaries.map(salary => [
      salary.employeeName,
      salary.netAmount.toLocaleString('en-LK', { style: 'currency', currency: 'LKR' }),
      salary.paymentPeriod,
      paymentMethods.find(m => m.value === salary.paymentMethod)?.label || salary.paymentMethod
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Employee Name', 'Net Amount', 'Payment Period', 'Payment Method']],
      body: tableData,
      styles: {
        fontSize: 10,
        cellPadding: 2,
        overflow: 'linebreak'
      },
      headStyles: {
        fillColor: [0, 102, 204],
        textColor: 255,
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240]
      },
      margin: { top: 40, left: 20, right: 20 },
      didDrawPage: function (data) {
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
          `Generated on: ${new Date().toLocaleDateString()}`,
          data.settings.margin.left,
          doc.internal.pageSize.height - 10
        );
      }
    });

    doc.save(`Crystal_Core_Salary_Report_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  useEffect(() => {
    fetchSalaries();
  }, []);

  const fetchSalaries = async () => {
    try {
      const response = await fetch('http://localhost:5001/financial/salaries/');
      if (!response.ok) throw new Error('Failed to fetch salaries');
      const data = await response.json();
      setSalaries(data);
      showAlert('Salaries loaded successfully', 'success');
    } catch (error) {
      showAlert('Failed to load salaries', 'error');
    }
  };

  const filteredSalaries = salaries.filter((salary) =>
    salary.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    salary.paymentPeriod.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditOpen = (salary) => {
    let paymentPeriod = '';
    if (salary.paymentPeriod) {
      const [monthName, year] = salary.paymentPeriod.split(' ');
      const monthIndex = new Date(Date.parse(`${monthName} 1, ${year}`)).getMonth();
      paymentPeriod = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    }
    setSelectedSalary(salary);
    setEditData({ ...salary, paymentPeriod });
    setEditErrors({});
    setEditOpen(true);
  };

  const handleDeleteOpen = (salary) => {
    setSelectedSalary(salary);
    setDeleteOpen(true);
  };

  const handleAddOpen = () => {
    setAddData({
      employeeName: '', paymentMethod: '', basePay: '', allowances: '', bonus: '', overtimePay: '', paymentPeriod: '', notes: ''
    });
    setAddErrors({});
    setAddOpen(true);
  };

  const handleClose = () => {
    setEditOpen(false);
    setDeleteOpen(false);
    setAddOpen(false);
    setSelectedSalary(null);
  };

  const handleEditSubmit = async () => {
    const errors = validateForm(editData);
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) {
      showAlert('Please fix all validation errors', 'warning');
      return;
    }

    try {
      const paymentPeriod = editData.paymentPeriod
        ? new Date(editData.paymentPeriod).toLocaleString('default', { month: 'long', year: 'numeric' })
        : '';
      const response = await fetch(`http://localhost:5001/financial/salaries/${selectedSalary._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editData,
          basePay: Number(editData.basePay),
          allowances: Number(editData.allowances || 0),
          bonus: Number(editData.bonus || 0),
          overtimePay: Number(editData.overtimePay || 0),
          paymentPeriod,
        }),
      });
      if (response.ok) {
        await fetchSalaries();
        showAlert(`Salary for ${editData.employeeName} updated successfully`, 'success');
        handleClose();
      } else {
        showAlert('Failed to update salary', 'error');
      }
    } catch (error) {
      showAlert('Error occurred while updating salary', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await fetch(`http://localhost:5001/financial/salaries/${selectedSalary._id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        await fetchSalaries();
        showAlert(`Salary for ${selectedSalary.employeeName} deleted successfully`, 'success');
        handleClose();
      } else {
        showAlert('Failed to delete salary', 'error');
      }
    } catch (error) {
      showAlert('Error occurred while deleting salary', 'error');
    }
  };

  const handleAddSubmit = async () => {
    const errors = validateForm(addData);
    setAddErrors(errors);
    if (Object.keys(errors).length > 0) {
      showAlert('Please fix all validation errors', 'warning');
      return;
    }

    const paymentPeriod = addData.paymentPeriod
      ? new Date(addData.paymentPeriod).toLocaleString('default', { month: 'long', year: 'numeric' })
      : '';
    const payload = {
      employeeName: addData.employeeName,
      paymentMethod: addData.paymentMethod,
      basePay: Number(addData.basePay),
      allowances: Number(addData.allowances || 0),
      bonus: Number(addData.bonus || 0),
      overtimePay: Number(addData.overtimePay || 0),
      paymentPeriod,
      notes: addData.notes || '',
    };

    try {
      const response = await fetch('http://localhost:5001/financial/salaries/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        await fetchSalaries();
        showAlert(`Salary for ${addData.employeeName} added successfully`, 'success');
        handleClose();
      } else {
        const errorData = await response.json();
        showAlert(`Failed to add salary: ${errorData.error || 'Unknown error'}`, 'error');
      }
    } catch (error) {
      showAlert('Error occurred while adding salary', 'error');
    }
  };

  return (
    <>
      <Header title="Salaries" subtitle="Salary Management" />
      <div className="p-4 bg-light min-vh-100">
        <div className="d-flex justify-content-between mb-4 flex-wrap gap-2">
          <input
            type="text"
            className="form-control w-50 search-input"
            placeholder="Search Salaries"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="d-flex gap-2">
            {/* <button className="add-income-btn" onClick={handleAddOpen}>
              <FaPlus /> Add Salary
            </button> */}
            <button className="btn btn-success" onClick={generatePDF}>
              <FaDownload /> Download PDF
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-striped table-hover custom-table">
            <thead>
              <tr>
                <th>Employee Name</th>
                <th className="text-end">Net Amount (LKR)</th>
                <th>Payment Period</th>
                <th>Payment Method</th>
                <th className="text-center">Options</th>
              </tr>
            </thead>
            <tbody>
              {filteredSalaries.map((salary) => (
                <tr key={salary._id}>
                  <td>{salary.employeeName}</td>
                  <td className="text-end">{salary.netAmount.toLocaleString('en-LK', { style: 'currency', currency: 'LKR' })}</td>
                  <td>{salary.paymentPeriod}</td>
                  <td>{paymentMethods.find(m => m.value === salary.paymentMethod)?.label || salary.paymentMethod}</td>
                  <td className="text-center">
                    <button
                      className="btn p-0 me-2 text-success"
                      onClick={() => generateIndividualPDF(salary)}
                    >
                      <FiDownload />
                    </button>
                    <button
                      className="btn p-0 me-2 text-warning"
                      onClick={() => handleEditOpen(salary)}
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="btn p-0 text-danger"
                      onClick={() => handleDeleteOpen(salary)}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {editOpen && (
          <div className="popup-overlay">
            <div className="popup-content">
              <h3>Edit Salary</h3>
              <div className="mb-3">
                <label className="form-label">Employee Name</label>
                <input
                  type="text"
                  className={`form-control ${editErrors.employeeName ? 'is-invalid' : ''}`}
                  value={editData.employeeName}
                  onChange={(e) => handleInputChange(setEditData, setEditErrors, 'employeeName', e.target.value, editData)}
                />
                {editErrors.employeeName && <div className="invalid-feedback">{editErrors.employeeName}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Payment Method</label>
                <select
                  className={`form-select ${editErrors.paymentMethod ? 'is-invalid' : ''}`}
                  value={editData.paymentMethod}
                  onChange={(e) => handleInputChange(setEditData, setEditErrors, 'paymentMethod', e.target.value, editData)}
                >
                  {paymentMethods.map((method) => (
                    <option key={method.value} value={method.value}>{method.label}</option>
                  ))}
                </select>
                {editErrors.paymentMethod && <div className="invalid-feedback">{editErrors.paymentMethod}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Base Pay</label>
                <input
                  type="number"
                  className={`form-control ${editErrors.basePay ? 'is-invalid' : ''}`}
                  value={editData.basePay}
                  onChange={(e) => handleInputChange(setEditData, setEditErrors, 'basePay', e.target.value, editData)}
                />
                {editErrors.basePay && <div className="invalid-feedback">{editErrors.basePay}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Allowances</label>
                <input
                  type="number"
                  className={`form-control ${editErrors.allowances ? 'is-invalid' : ''}`}
                  value={editData.allowances}
                  onChange={(e) => handleInputChange(setEditData, setEditErrors, 'allowances', e.target.value, editData)}
                />
                {editErrors.allowances && <div className="invalid-feedback">{editErrors.allowances}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Bonus</label>
                <input
                  type="number"
                  className={`form-control ${editErrors.bonus ? 'is-invalid' : ''}`}
                  value={editData.bonus}
                  onChange={(e) => handleInputChange(setEditData, setEditErrors, 'bonus', e.target.value, editData)}
                />
                {editErrors.bonus && <div className="invalid-feedback">{editErrors.bonus}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Overtime Pay</label>
                <input
                  type="number"
                  className={`form-control ${editErrors.overtimePay ? 'is-invalid' : ''}`}
                  value={editData.overtimePay}
                  onChange={(e) => handleInputChange(setEditData, setEditErrors, 'overtimePay', e.target.value, editData)}
                />
                {editErrors.overtimePay && <div className="invalid-feedback">{editErrors.overtimePay}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Payment Period</label>
                <input
                  type="month"
                  className={`form-control ${editErrors.paymentPeriod ? 'is-invalid' : ''}`}
                  value={editData.paymentPeriod}
                  onChange={(e) => handleInputChange(setEditData, setEditErrors, 'paymentPeriod', e.target.value, editData)}
                />
                {editErrors.paymentPeriod && <div className="invalid-feedback">{editErrors.paymentPeriod}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Notes</label>
                <input
                  type="text"
                  className="form-control"
                  value={editData.notes}
                  onChange={(e) => handleInputChange(setEditData, setEditErrors, 'notes', e.target.value, editData)}
                />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={handleClose}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleEditSubmit}>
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
              <p>Are you sure you want to delete the salary for "{selectedSalary?.employeeName}"?</p>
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
              <h3>Add Salary</h3>
              <div className="mb-3">
                <label className="form-label">Employee Name</label>
                <input
                  type="text"
                  className={`form-control ${addErrors.employeeName ? 'is-invalid' : ''}`}
                  value={addData.employeeName}
                  onChange={(e) => handleInputChange(setAddData, setAddErrors, 'employeeName', e.target.value, addData)}
                />
                {addErrors.employeeName && <div className="invalid-feedback">{addErrors.employeeName}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Payment Method</label>
                <select
                  className={`form-select ${addErrors.paymentMethod ? 'is-invalid' : ''}`}
                  value={addData.paymentMethod}
                  onChange={(e) => handleInputChange(setAddData, setAddErrors, 'paymentMethod', e.target.value, addData)}
                >
                  {paymentMethods.map((method) => (
                    <option key={method.value} value={method.value}>{method.label}</option>
                  ))}
                </select>
                {addErrors.paymentMethod && <div className="invalid-feedback">{addErrors.paymentMethod}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Base Pay</label>
                <input
                  type="number"
                  className={`form-control ${addErrors.basePay ? 'is-invalid' : ''}`}
                  value={addData.basePay}
                  onChange={(e) => handleInputChange(setAddData, setAddErrors, 'basePay', e.target.value, addData)}
                />
                {addErrors.basePay && <div className="invalid-feedback">{addErrors.basePay}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Allowances</label>
                <input
                  type="number"
                  className={`form-control ${addErrors.allowances ? 'is-invalid' : ''}`}
                  value={addData.allowances}
                  onChange={(e) => handleInputChange(setAddData, setAddErrors, 'allowances', e.target.value, addData)}
                />
                {addErrors.allowances && <div className="invalid-feedback">{addErrors.allowances}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Bonus</label>
                <input
                  type="number"
                  className={`form-control ${addErrors.bonus ? 'is-invalid' : ''}`}
                  value={addData.bonus}
                  onChange={(e) => handleInputChange(setAddData, setAddErrors, 'bonus', e.target.value, addData)}
                />
                {addErrors.bonus && <div className="invalid-feedback">{addErrors.bonus}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Overtime Pay</label>
                <input
                  type="number"
                  className={`form-control ${addErrors.overtimePay ? 'is-invalid' : ''}`}
                  value={addData.overtimePay}
                  onChange={(e) => handleInputChange(setAddData, setAddErrors, 'overtimePay', e.target.value, addData)}
                />
                {addErrors.overtimePay && <div className="invalid-feedback">{addErrors.overtimePay}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Payment Period</label>
                <input
                  type="month"
                  className={`form-control ${addErrors.paymentPeriod ? 'is-invalid' : ''}`}
                  value={addData.paymentPeriod}
                  onChange={(e) => handleInputChange(setAddData, setAddErrors, 'paymentPeriod', e.target.value, addData)}
                />
                {addErrors.paymentPeriod && <div className="invalid-feedback">{addErrors.paymentPeriod}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Notes</label>
                <input
                  type="text"
                  className="form-control"
                  value={addData.notes}
                  onChange={(e) => handleInputChange(setAddData, setAddErrors, 'notes', e.target.value, addData)}
                />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={handleClose}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleAddSubmit}>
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