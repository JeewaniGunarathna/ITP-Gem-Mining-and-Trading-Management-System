// import React, { useState, useEffect } from 'react';
// import Header from '../components/Header.js';
// import { useAlert } from '../context/AlertContext.js';

// export default function Summary() {
//   const [data, setData] = useState([]);
//   const [totalIncome, setTotalIncome] = useState(0);
//   const [totalExpense, setTotalExpense] = useState(0);
//   const [totalBalance, setTotalBalance] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const { showAlert } = useAlert();

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const [incomesResponse, expensesResponse] = await Promise.all([
//           fetch('http://localhost:5000/api/financial/incomes'),
//           fetch('http://localhost:5000/api/financial/expenses'),
//         ]);

//         if (!incomesResponse.ok) {
//           throw new Error(`Failed to fetch incomes: ${incomesResponse.statusText}`);
//         }
//         if (!expensesResponse.ok) {
//           throw new Error(`Failed to fetch expenses: ${expensesResponse.statusText}`);
//         }

//         const incomes = await incomesResponse.json();
//         const expenses = await expensesResponse.json();

//         if (!Array.isArray(incomes) || !Array.isArray(expenses)) {
//           throw new Error('Fetched data is not an array');
//         }

//         const formattedIncomes = incomes.map((item) => ({
//           ...item,
//           type: 'income',
//           amountDisplay: `+${item.amount}`,
//           dateTime: new Date(item.date).toISOString(),
//         }));
//         const formattedExpenses = expenses.map((item) => ({
//           ...item,
//           type: 'expense',
//           amountDisplay: `-${item.amount}`,
//           dateTime: new Date(item.date).toISOString(),
//         }));

//         const allTransactions = [...formattedIncomes, ...formattedExpenses];

//         const incomeSum = incomes.reduce((sum, item) => sum + item.amount, 0);
//         const expenseSum = expenses.reduce((sum, item) => sum + item.amount, 0);
//         const balance = incomeSum - expenseSum;

//         setTotalIncome(incomeSum);
//         setTotalExpense(expenseSum);
//         setTotalBalance(balance);

//         const sortedTransactions = allTransactions.sort((a, b) => {
//           return new Date(b.dateTime) - new Date(a.dateTime);
//         });

//         setData(sortedTransactions);
//         setLoading(false);
//         showAlert('Summary data loaded successfully', 'success');
//       } catch (error) {
//         console.error('Error fetching data:', error);
//         setError(error.message);
//         setLoading(false);
//         showAlert('Failed to load summary data', 'error');
//       }
//     };

//     fetchData();
//   }, []);

//   const filteredData = data.filter((item) =>
//     searchTerm
//       ? item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         (item.category?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
//         (item.description?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
//         (item.department?.toLowerCase().includes(searchTerm.toLowerCase()) || '')
//       : true
//   );

//   if (loading) {
//     return (
//       <div className="p-4 bg-light min-vh-100">
//         <p>Loading...</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="p-4 bg-light min-vh-100">
//         <p>Error: {error}</p>
//       </div>
//     );
//   }

//   return (
//   <>
//     <Header title="Summary" subtitle="Full Transaction History" />
//       <div className="p-4 bg-light min-vh-100">
//         <div className="row mb-4">
          
//           <div className="col-md-4">
           
//             <div className="card text-center p-3">
//               <h5>Total Income</h5>
//               <p className="text-success">LKR {totalIncome.toLocaleString()}</p>
//             </div>
//           </div>
//           <div className="col-md-4">
//             <div className="card text-center p-3">
//               <h5>Total Expense</h5>
//               <p className="text-danger">LKR {totalExpense.toLocaleString()}</p>
//             </div>
//           </div>
//           <div className="col-md-4">
//             <div className="card text-center p-3">
//               <h5>Total Balance</h5>
//               <p className={totalBalance >= 0 ? 'text-success' : 'text-danger'}>
//                 LKR {totalBalance.toLocaleString()}
//               </p>
//             </div>
//           </div>
//         </div>

//         <div className="mb-4">
//           <input
//             type="text"
//             className="form-control"
//             placeholder="Search by type, category, description, or department..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//           />
//         </div>

//         <div className="table-responsive">
//           <table className="table table-striped">
//             <thead className="thead-dark">
//               <tr>
//                 <th>Type</th>
//                 <th>Category</th>
//                 <th>Amount</th>
//                 <th>Date</th>
//                 <th>Department</th>
//                 <th>Description</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredData.map((item, index) => (
//                 <tr key={index}>
//                   <td>{item.type}</td>
//                   <td>{item.category || '-'}</td>
//                   <td style={{ color: item.type === 'income' ? 'green' : 'red' }}>
//                     {item.amountDisplay}
//                   </td>
//                   <td>{new Date(item.date).toLocaleDateString()}</td>
//                   <td>{item.department || '-'}</td>
//                   <td>{item.description || '-'}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </>
//   );
// }


import React, { useState, useEffect } from 'react';
import Header from '../../components/Header.js';
import { useAlert } from '../../context/AlertContext.js';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


export default function Summary() {
  const [data, setData] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [totalBalance, setTotalBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { showAlert } = useAlert();

  // At the top of your Summary component
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  });

  const handleDownloadPDF = () => {
    let filteredIncomes, filteredExpenses;
  
    if (!selectedMonth) {
      // No month selected — include ALL data
      filteredIncomes = data.filter((item) => item.type === 'income');
      filteredExpenses = data.filter((item) => item.type === 'expense');
    } else {
      // Filter by selected month
      const [year, month] = selectedMonth.split('-');
      filteredIncomes = data.filter((item) =>
        item.type === 'income' &&
        new Date(item.date).getMonth() + 1 === parseInt(month) &&
        new Date(item.date).getFullYear() === parseInt(year)
      );
      filteredExpenses = data.filter((item) =>
        item.type === 'expense' &&
        new Date(item.date).getMonth() + 1 === parseInt(month) &&
        new Date(item.date).getFullYear() === parseInt(year)
      );
    }
  
    const incomeSum = filteredIncomes.reduce((sum, item) => sum + item.amount, 0);
    const expenseSum = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
  
    generatePDF(filteredIncomes, filteredExpenses, incomeSum, expenseSum);
  };
  
  

  const generatePDF = (incomes, expenses, totalIncome, totalExpense) => {
    const pdf = new jsPDF('p', 'mm', 'a4');
  
    // Title
    pdf.setTextColor(0, 102, 204);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text("Crystal Core", 105, 20, { align: "center" });
  
    // Subtitle
    pdf.setFontSize(12);
    pdf.setTextColor(100);
    const monthYear = selectedMonth
      ? new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' })
      : 'All Months';
    pdf.text(`Finance Report for ${monthYear}`, 105, 30, { align: "center" });
  
    // Divider line
    pdf.setDrawColor(0, 102, 204);
    pdf.line(20, 35, 190, 35);
  
    // Income Table
    let yPosition = 45;
    pdf.setFontSize(12);
    pdf.setTextColor(0);
    pdf.text("Income Details", 10, yPosition);
    yPosition += 5;
  
    autoTable(pdf, {
      startY: yPosition,
      head: [['Type', 'Description', 'Amount (LKR)', 'Category', 'Department']],
      body: incomes.map((item) => [
        'Income',
        item.description,
        item.amount.toFixed(2),
        item.category || '-',
        item.department || '-',
      ]),
      foot: [['', 'Total', totalIncome.toFixed(2), '', '']],
      styles: { fontSize: 10 },
      headStyles: { fillColor: [0, 102, 204], textColor: [255, 255, 255] },
      footStyles: { fillColor: [200, 200, 200], textColor: [0, 0, 0], fontStyle: 'bold' },
      margin: { left: 10, right: 10 },
    });
  
    // Expense Table
    yPosition = pdf.lastAutoTable.finalY + 10;
    pdf.setFontSize(12);
    pdf.text("Expense Details", 10, yPosition);
    yPosition += 5;
  
    autoTable(pdf, {
      startY: yPosition,
      head: [['Type', 'Description', 'Amount (LKR)', 'Category', 'Department']],
      body: expenses.map((item) => [
        'Expense',
        item.description,
        item.amount.toFixed(2),
        item.category || '-',
        item.department || '-',
      ]),
      foot: [['', 'Total', totalExpense.toFixed(2), '', '']],
      styles: { fontSize: 10 },
      headStyles: { fillColor: [0, 102, 204], textColor: [255, 255, 255] },
      footStyles: { fillColor: [200, 200, 200], textColor: [0, 0, 0], fontStyle: 'bold' },
      margin: { left: 10, right: 10 },
    });
  
    // Final Balance
    yPosition = pdf.lastAutoTable.finalY + 10;
    pdf.setFontSize(12);
    pdf.setTextColor(0, 102, 204);
    pdf.setFont("helvetica", "bold");
    const balance = totalIncome - totalExpense;
    pdf.text(`${balance >= 0 ? 'Profit' : 'Loss'}: LKR ${Math.abs(balance).toFixed(2)}`, 10, yPosition);
  
    pdf.save(`Finance_Report_${selectedMonth || 'All_Months'}.pdf`);
  };
  


  useEffect(() => {
    const fetchData = async () => {
      try {
        const [incomesResponse, expensesResponse] = await Promise.all([
          fetch('http://localhost:5001/financial/incomes'),
          fetch('http://localhost:5001/financial/expenses'),
        ]);

        if (!incomesResponse.ok) {
          throw new Error(`Failed to fetch incomes: ${incomesResponse.statusText}`);
        }
        if (!expensesResponse.ok) {
          throw new Error(`Failed to fetch expenses: ${expensesResponse.statusText}`);
        }

        const incomes = await incomesResponse.json();
        const expenses = await expensesResponse.json();

        if (!Array.isArray(incomes) || !Array.isArray(expenses)) {
          throw new Error('Fetched data is not an array');
        }

        const formattedIncomes = incomes.map((item) => ({
          ...item,
          type: 'income',
          amountDisplay: `+${item.amount}`,
          dateTime: new Date(item.date).toISOString(),
        }));
        const formattedExpenses = expenses.map((item) => ({
          ...item,
          type: 'expense',
          amountDisplay: `-${item.amount}`,
          dateTime: new Date(item.date).toISOString(),
        }));

        const allTransactions = [...formattedIncomes, ...formattedExpenses];

        const incomeSum = incomes.reduce((sum, item) => sum + item.amount, 0);
        const expenseSum = expenses.reduce((sum, item) => sum + item.amount, 0);
        const balance = incomeSum - expenseSum;

        setTotalIncome(incomeSum);
        setTotalExpense(expenseSum);
        setTotalBalance(balance);

        const sortedTransactions = allTransactions.sort((a, b) => {
          return new Date(b.dateTime) - new Date(a.dateTime);
        });

        setData(sortedTransactions);
        setLoading(false);
        showAlert('Summary data loaded successfully', 'success');
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(error.message);
        setLoading(false);
        showAlert('Failed to load summary data', 'error');
      }
    };

    fetchData();
  }, []);

  const filteredData = data.filter((item) => {
    const matchesSearch = searchTerm
      ? item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.category?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
        (item.description?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
        (item.department?.toLowerCase().includes(searchTerm.toLowerCase()) || '')
      : true;
  
    if (!selectedMonth) {
      // No month selected = show all months
      return matchesSearch;
    }
  
    const [year, month] = selectedMonth.split('-');
    const itemDate = new Date(item.date);
    const matchesMonth =
      itemDate.getFullYear() === parseInt(year) &&
      itemDate.getMonth() + 1 === parseInt(month);
  
    return matchesSearch && matchesMonth;
  });
  
  const monthIncome = filteredData
  .filter((item) => item.type === 'income')
  .reduce((sum, item) => sum + item.amount, 0);

const monthExpense = filteredData
  .filter((item) => item.type === 'expense')
  .reduce((sum, item) => sum + item.amount, 0);

const monthBalance = monthIncome - monthExpense;


  if (loading) {
    return (
      <div className="p-4 bg-light min-vh-100">
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-light min-vh-100">
        <p>Error: {error}</p>
      </div>
    );
  }
  

  return (
  <>
    <Header title="Balance Sheet" subtitle="Full Transaction History" />
      <div className="p-4 bg-light min-vh-100">
        <div className="row mb-4">
          
          <div className="col-md-4">
           
            <div className="card text-center p-3">
              <h5>Total Income</h5>
              <p className="text-success">LKR {monthIncome.toLocaleString()}</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card text-center p-3">
              <h5>Total Expense</h5>
              <p className="text-danger">LKR {monthExpense.toLocaleString()}</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card text-center p-3">
              <h5>Total Balance</h5>
              <p className={monthBalance >= 0 ? 'text-success' : 'text-danger'}>
  LKR {monthBalance.toLocaleString()}
</p>
            </div>
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
              <input
                type="text"
                className="form-control"
                placeholder="Search transactions"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '350px' }}
              />

              <div className="d-flex align-items-center gap-2">
                <input
                  type="month"
                  className="form-control"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  style={{ maxWidth: '180px' }}
                />

            <button className="btn btn-primary" onClick={handleDownloadPDF}>
              <i className="fas fa-download me-2"></i> Download Monthly Report
            </button>

              </div>
            </div>

        <div className="table-responsive">
          {/* <table className="table table-striped">
            <thead className="thead-dark"> */}
            <table className="table table-striped table-bordered">
            <thead className="bg-dark text-white">
              <tr>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Department</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((item, index) => (
                  <tr key={index}>
                    <td>{item.type}</td>
                    <td>{item.category || '-'}</td>
                    <td style={{ color: item.type === 'income' ? 'green' : 'red' }}>
                      {item.amountDisplay}
                    </td>
                    <td>{new Date(item.date).toLocaleDateString()}</td>
                    <td>{item.department || '-'}</td>
                    <td>{item.description || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-3">
                    No Transaction found
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>
    </>
  );
}