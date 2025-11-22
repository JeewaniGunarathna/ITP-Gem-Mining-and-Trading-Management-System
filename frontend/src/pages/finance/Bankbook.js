
import React, { useState, useEffect } from 'react';
import Header from '../../components/Header.js';
import { FaEdit, FaTrash, FaPlus, FaFilePdf } from 'react-icons/fa';
import { useAlert } from '../../context/AlertContext.js';
import '../../styles/finance/Common.css';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function BankBook() {
  const [bankBooks, setBankBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selectedBankBook, setSelectedBankBook] = useState(null);

  /* ---------- STATE ---------- */
  const emptyTxn = { transactionType: '', amount: '', date: '', description: '' };
  const [editData, setEditData] = useState(emptyTxn);
  const [addData, setAddData]   = useState(emptyTxn);
  const [editErrors, setEditErrors] = useState({});
  const [addErrors, setAddErrors]   = useState({});
  /* --------------------------- */

  const { showAlert } = useAlert();
  const positiveTypes = ['deposit', 'receipt', 'refund', 'interest', 'dividend', 'investment'];
  const negativeTypes = ['withdrawal', 'payment', 'fee', 'taxes', 'insurance', 'principal', 'transfer', 'loan'];

  /* ---------- VALIDATION ---------- */
  const isNumber = (val) => /^[0-9]+$/.test(val);
  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'transactionType':
        if (!value) error = 'Transaction type is required';
        break;
      case 'amount':
        if (!value) error = 'Amount must be a positive number with up to 10 digits and cannot start with 0';
        else if (!isNumber(value)) error = 'Only digits are allowed';
        else if (value.length > 10) error = 'Maximum 10 digits';
        else if (value.startsWith('0')) error = 'Cannot start with 0';
        else if (Number(value) <= 0) error = 'Must be greater than 0';
        break;
      case 'date':
        if (!value) error = 'Date is required';
        else if (new Date(value).setHours(0,0,0,0) > new Date().setHours(0,0,0,0))
          error = 'Future dates are not allowed';
        break;
      case 'description':
        if (!value) error = 'Description is required';
        break;
      default: break;
    }
    return error;
  };

  const validateForm = (data) => {
    const errs = {};
    Object.keys(data).forEach((k) => {
      const e = validateField(k, data[k]);
      if (e) errs[k] = e;
    });
    return errs;
  };
  /* -------------------------------- */

  /* ---- ONCHANGE WITH HARD FILTERS ---- */
  const handleInputChange = (setter, errorSetter, field, rawVal, data) => {
    let val = rawVal;

    if (field === 'amount') {
      // keep digits only, cut to 10, strip leading zeros
      val = val.replace(/\D+/g, '').slice(0, 10);
      if (val.startsWith('0')) val = val.replace(/^0+/, ''); // remove all leading 0
    }

    if (field === 'date' && val) {
      const todayISO = new Date().toISOString().split('T')[0];
      if (val > todayISO) val = todayISO; // clamp
    }

    const newData = { ...data, [field]: val };
    setter(newData);
    errorSetter((prev) => ({ ...prev, [field]: validateField(field, val) }));
  };
  /* ------------------------------------ */

  /* ---------- FETCH DATA ---------- */
  useEffect(() => { fetchBankBooks(); }, []);
  const fetchBankBooks = async () => {
    try {
      const res = await fetch('http://localhost:5001/financial/bankbooks/');
      if (!res.ok) throw new Error();
      const json = await res.json();
      setBankBooks(json);
      showAlert('Bank book transactions loaded successfully', 'success');
    } catch {
      showAlert('Failed to load bank book transactions', 'error');
    }
  };
  /* -------------------------------- */

  const filteredBankBooks = bankBooks.filter((b) => {
    const d = new Date(b.date);
    const monthOk = selectedMonth
      ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}` === selectedMonth
      : true;
    const searchOk = searchTerm
      ? b.transactionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.description.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    return monthOk && searchOk;
  });

  /* ---------- MODAL HELPERS ---------- */
  const handleEditOpen = (b) => { setSelectedBankBook(b); setEditData({ ...b, date:b.date.split('T')[0] }); setEditErrors({}); setEditOpen(true); };
  const handleDeleteOpen = (b) => { setSelectedBankBook(b); setDeleteOpen(true); };
  const handleAddOpen = () => { setAddData(emptyTxn); setAddErrors({}); setAddOpen(true); };
  const handleClose = () => { setEditOpen(false); setDeleteOpen(false); setAddOpen(false); setSelectedBankBook(null); };
  /* ----------------------------------- */

  /* ---------- CRUD ---------- */
  const handleEditSubmit = async () => {
    const errs = validateForm(editData);
    setEditErrors(errs);
    if (Object.keys(errs).length) return showAlert('Please fix validation errors', 'warning');

    try {
      const res = await fetch(`http://localhost:5001/financial/bankbooks/${selectedBankBook._id}`, {
        method: 'PUT', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ ...editData, amount:Number(editData.amount) }),
      });
      if (res.ok) { await fetchBankBooks(); showAlert('Transaction updated','success'); handleClose(); }
      else showAlert('Failed to update','error');
    } catch { showAlert('Error updating','error'); }
  };

  const handleDeleteConfirm = async () => {
    try {
      const res = await fetch(`http://localhost:5001/financial/bankbooks/${selectedBankBook._id}`, { method:'DELETE' });
      if (res.ok) { await fetchBankBooks(); showAlert('Transaction deleted','success'); handleClose(); }
      else showAlert('Failed to delete','error');
    } catch { showAlert('Error deleting','error'); }
  };

  const handleAddSubmit = async () => {
    const errs = validateForm(addData);
    setAddErrors(errs);
    if (Object.keys(errs).length) return showAlert('Please fix validation errors', 'warning');

    try {
      const res = await fetch('http://localhost:5001/financial/bankbooks/', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ ...addData, amount:Number(addData.amount) }),
      });
      if (res.ok) { await fetchBankBooks(); showAlert('Transaction added','success'); handleClose(); }
      else showAlert('Failed to add','error');
    } catch { showAlert('Error adding','error'); }
  };
  /* ------------------------- */

  /* ---------- PDF ---------- */
  const generatePDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica','bold'); doc.setFontSize(16); doc.setTextColor(0,102,204);
    doc.text('Crystal Core', 105, 15, { align:'center' });

    const monthLabel = selectedMonth
      ? new Date(selectedMonth.split('-')[0], selectedMonth.split('-')[1]-1)
          .toLocaleString('en-US',{month:'long',year:'numeric'})
      : 'All Months';
    doc.setFontSize(12); doc.setTextColor(100);
    doc.text(`Bankbook Transactions for ${monthLabel}`, 105, 25, { align:'center' });
    doc.setDrawColor(0,102,204); doc.line(20,30,190,30);

    const rows = filteredBankBooks.map((b)=>[
      b.transactionType,
      `${positiveTypes.includes(b.transactionType)?'+':'-'} LKR ${b.amount}`,
      b.balance,
      new Date(b.date).toLocaleDateString(),
      b.description,
    ]);
    autoTable(doc,{
      head:[['Transaction Type','Amount','Balance','Date','Description']],
      body:rows,
      startY:35,
      styles:{ halign:'center' },
      headStyles:{ fillColor:[0,102,204], textColor:[255,255,255] },
    });
    doc.save(`BankBook_${monthLabel}.pdf`);
  };
  /* ------------------------ */

  return (
    <>
      <Header title="Bank Book" subtitle="Bank Book Management" />
      <div className="p-4 bg-light min-vh-100">

        {/* SEARCH & ACTIONS */}
        <div className="d-flex justify-content-between mb-4 flex-wrap gap-2">
          <div className="d-flex gap-2 w-50">
            <input
              type="text" className="form-control search-input"
              placeholder="Search Bank Book"
              value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)}
              style={{flex:'1'}}
            />
            <input
              type="month" className="form-control search-input"
              value={selectedMonth} onChange={(e)=>setSelectedMonth(e.target.value)}
              style={{flex:'1'}}
            />
          </div>
          <div className="d-flex gap-2">
            <button className="add-income-btn" onClick={handleAddOpen}><FaPlus/> Add Transaction</button>
            <button className="btn btn-success" onClick={generatePDF}><FaFilePdf/> Download Report</button>
          </div>
        </div>

        {/* TABLE */}
        <div className="table-responsive">
          <table className="table table-striped table-hover custom-table">
            <thead>
              <tr>
                <th>Transaction Type</th><th className="text-end">Amount</th>
                <th className="text-end">Balance</th><th>Date</th><th>Description</th>
                <th className="text-center">Options</th>
              </tr>
            </thead>
            <tbody>
              {filteredBankBooks.map((b)=>(
                <tr key={b._id}>
                  <td>{b.transactionType}</td>
                  <td className="text-end">
                    <span style={{color:positiveTypes.includes(b.transactionType)?'#16a34a':'#dc2626'}}>
                      {positiveTypes.includes(b.transactionType)?'+':'-'} LKR {b.amount}
                    </span>
                  </td>
                  <td className="text-end">{b.balance}</td>
                  <td>{new Date(b.date).toLocaleDateString()}</td>
                  <td>{b.description}</td>
                  <td className="text-center">
                    <button className="btn p-0 me-2 text-warning" onClick={()=>handleEditOpen(b)}><FaEdit/></button>
                    <button className="btn p-0 text-danger"   onClick={()=>handleDeleteOpen(b)}><FaTrash/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* EDIT MODAL */}
        {editOpen && (
          <EditAddModal
            title="Edit Bank Book Transaction"
            data={editData} errors={editErrors}
            setData={setEditData} setErrors={setEditErrors}
            onClose={handleClose} onSave={handleEditSubmit}
            handleInputChange={handleInputChange}
          />
        )}

        {/* DELETE MODAL */}
        {deleteOpen && (
          <div className="popup-overlay">
            <div className="popup-content">
              <h3>Confirm Delete</h3>
              <p>Are you sure you want to delete the transaction "{selectedBankBook?.transactionType}"?</p>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={handleClose}>Cancel</button>
                <button className="btn btn-primary" onClick={handleDeleteConfirm}>Delete</button>
              </div>
            </div>
          </div>
        )}

        {/* ADD MODAL */}
        {addOpen && (
          <EditAddModal
            title="Add Bank Book Transaction"
            data={addData} errors={addErrors}
            setData={setAddData} setErrors={setAddErrors}
            onClose={handleClose} onSave={handleAddSubmit}
            handleInputChange={handleInputChange}
          />
        )}
      </div>
    </>
  );
}

/* ---------- REUSABLE MODAL ---------- */
const EditAddModal = ({ title, data, errors, setData, setErrors, onClose, onSave, handleInputChange }) => (
  <div className="popup-overlay">
    <div className="popup-content">
      <h3>{title}</h3>

      {/* Transaction Type */}
      <div className="mb-3">
        <label className="form-label">Transaction Type</label>
        <select
          className={`form-control ${errors.transactionType ? 'is-invalid' : ''}`}
          value={data.transactionType}
          onChange={(e)=>handleInputChange(setData,setErrors,'transactionType',e.target.value,data)}
        >
          <option value="">Select Type</option>
          {['deposit','withdrawal','transfer','payment','receipt','refund','fee','interest','loan','dividend','tax','adjustment','investment']
            .map((v)=><option key={v} value={v}>{v.charAt(0).toUpperCase()+v.slice(1)}</option>)}
        </select>
        {errors.transactionType && <div className="invalid-feedback">{errors.transactionType}</div>}
      </div>

      {/* Amount */}
      <div className="mb-3">
        <label className="form-label">Amount</label>
        <input
          type="text" inputMode="numeric"
          className={`form-control ${errors.amount ? 'is-invalid' : ''}`}
          value={data.amount}
          onChange={(e)=>handleInputChange(setData,setErrors,'amount',e.target.value,data)}
        />
        {errors.amount && <div className="invalid-feedback">{errors.amount}</div>}
      </div>

      {/* Date */}
      <div className="mb-3">
        <label className="form-label">Date</label>
        <input
          type="date" max={new Date().toISOString().split('T')[0]}
          className={`form-control ${errors.date ? 'is-invalid' : ''}`}
          value={data.date}
          onChange={(e)=>handleInputChange(setData,setErrors,'date',e.target.value,data)}
        />
        {errors.date && <div className="invalid-feedback">{errors.date}</div>}
      </div>

      {/* Description */}
      <div className="mb-3">
        <label className="form-label">Description</label>
        <input
          type="text"
          className={`form-control ${errors.description ? 'is-invalid' : ''}`}
          value={data.description}
          onChange={(e)=>handleInputChange(setData,setErrors,'description',e.target.value,data)}
        />
        {errors.description && <div className="invalid-feedback">{errors.description}</div>}
      </div>

      <div className="d-flex justify-content-end gap-2">
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary"   onClick={onSave}>Save</button>
      </div>
    </div>
  </div>
);
