import { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { PieChart, Pie, Cell, Legend as PieLegend } from 'recharts';
import { FiDownload } from "react-icons/fi";
import axios from 'axios';
import Header from '../../components/Header';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; 

const Dashboard = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [chartData, setChartData] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [selectedDate, setSelectedDate] = useState(null);
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [incomePieData, setIncomePieData] = useState([]);
  const [expensePieData, setExpensePieData] = useState([]);
  const chartRef = useRef(null);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28EFF', '#FF6666', '#66CCCC'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [incomeRes, expenseRes] = await Promise.all([
          axios.get('http://localhost:5001/financial/incomes'),
          axios.get('http://localhost:5001/financial/expenses'),
        ]);

        const allIncomes = incomeRes.data;
        const allExpenses = expenseRes.data;

        let filteredIncomes = allIncomes;
        let filteredExpenses = allExpenses;
        let chartData = [];

        if (selectedMonth) {
          const monthStart = new Date(`${selectedMonth}-01`);
          const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);

          filteredIncomes = allIncomes.filter((item) => {
            const itemDate = new Date(item.date);
            return itemDate >= monthStart && itemDate <= monthEnd;
          });

          filteredExpenses = allExpenses.filter((item) => {
            const itemDate = new Date(item.date);
            return itemDate >= monthStart && itemDate <= monthEnd;
          });

          const daysInMonth = monthEnd.getDate();
          chartData = Array.from({ length: daysInMonth }, (_, i) => {
            const day = String(i + 1).padStart(2, '0');
            const dateStr = `${selectedMonth}-${day}`;
            return { date: day, income: 0, expense: 0, fullDate: dateStr };
          });

          filteredIncomes.forEach((income) => {
            const day = new Date(income.date).getDate();
            chartData[day - 1].income += income.amount;
          });

          filteredExpenses.forEach((expense) => {
            const day = new Date(expense.date).getDate();
            chartData[day - 1].expense += expense.amount;
          });
        } else {
          const allDates = [
            ...allIncomes.map((item) => new Date(item.date)),
            ...allExpenses.map((item) => new Date(item.date)),
          ];
          const uniqueMonths = [
            ...new Set(
              allDates.map((date) =>
                date.toISOString().slice(0, 7)
              )
            ),
          ].sort();

          chartData = uniqueMonths.map((month) => {
            const monthIncomes = allIncomes.filter(
              (item) => new Date(item.date).toISOString().slice(0, 7) === month
            );
            const monthExpenses = allExpenses.filter(
              (item) => new Date(item.date).toISOString().slice(0, 7) === month
            );
            const incomeSum = monthIncomes.reduce((sum, item) => sum + item.amount, 0);
            const expenseSum = monthExpenses.reduce((sum, item) => sum + item.amount, 0);
            return {
              date: new Date(month).toLocaleString('default', { month: 'short', year: 'numeric' }),
              income: incomeSum,
              expense: expenseSum,
              fullDate: month,
            };
          });
        }

        setIncomes(filteredIncomes);
        setExpenses(filteredExpenses);
        setChartData(chartData);

        const incomeSum = filteredIncomes.reduce((sum, item) => sum + item.amount, 0);
        const expenseSum = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
        setTotalIncome(incomeSum);
        setTotalExpense(expenseSum);

        // Prepare pie chart data for all incomes and expenses (not filtered by month)
        const incomeByCategory = allIncomes.reduce((acc, item) => {
          acc[item.category] = (acc[item.category] || 0) + item.amount;
          return acc;
        }, {});
        const incomePie = Object.entries(incomeByCategory).map(([name, value]) => ({
          name,
          value,
        }));
        setIncomePieData(incomePie);

        const expenseByCategory = allExpenses.reduce((acc, item) => {
          acc[item.category] = (acc[item.category] || 0) + item.amount;
          return acc;
        }, {});
        const expensePie = Object.entries(expenseByCategory).map(([name, value]) => ({
          name,
          value,
        }));
        setExpensePieData(expensePie);

        setSelectedDate(null);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [selectedMonth]);

  const getSelectedDateDetails = async () => {
    if (!selectedDate) return [];
    let selectedFullDate;
    if (selectedMonth) {
      selectedFullDate = `${selectedMonth}-${selectedDate.padStart(2, '0')}`;
    } else {
      selectedFullDate = selectedDate;
    }

    try {
      const [incomeRes, expenseRes] = await Promise.all([
        axios.get('http://localhost:5001/financial/incomes'),
        axios.get('http://localhost:5001financial/expenses'),
      ]);

      const incomes = incomeRes.data.filter(
        (item) => new Date(item.date).toISOString().slice(0, selectedMonth ? 10 : 7) === selectedFullDate
      );
      const expenses = expenseRes.data.filter(
        (item) => new Date(item.date).toISOString().slice(0, selectedMonth ? 10 : 7) === selectedFullDate
      );

      return [
        ...incomes.map((item) => ({ ...item, type: 'Income' })),
        ...expenses.map((item) => ({ ...item, type: 'Expense' })),
      ];
    } catch (error) {
      console.error('Error fetching date details:', error);
      return [];
    }
  };

  const handleChartClick = (data) => {
    if (data && data.activePayload && data.activePayload[0]) {
      setSelectedDate(data.activePayload[0].payload.date);
    }
  };

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  const generatePDF = () => {
    if (!chartRef.current) return;

    html2canvas(chartRef.current, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.setTextColor(0, 102, 204);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(16);
      pdf.text("Crystal Core", 105, 20, { align: "center" });

      pdf.setFontSize(12);
      pdf.setTextColor(100);
      const monthYear = selectedMonth
        ? new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' })
        : 'All Months';
      pdf.text(`Finance Report for ${monthYear}`, 105, 30, { align: "center" });

      pdf.setDrawColor(0, 102, 204);
      pdf.line(20, 35, 190, 35);

      pdf.addImage(imgData, 'PNG', 10, 45, imgWidth, imgHeight);

      let yPosition = 45 + imgHeight + 10;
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
          item.category,
          item.department,
        ]),
        foot: [['', 'Total', totalIncome.toFixed(2), '', '']],
        styles: { fontSize: 10 },
        headStyles: { fillColor: [0, 102, 204], textColor: [255, 255, 255] },
        footStyles: { fillColor: [200, 200, 200], textColor: [0, 0, 0], fontStyle: 'bold' },
        margin: { left: 10, right: 10 },
      });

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
          item.category,
          item.department,
        ]),
        foot: [['', 'Total', totalExpense.toFixed(2), '', '']],
        styles: { fontSize: 10 },
        headStyles: { fillColor: [0, 102, 204], textColor: [255, 255, 255] },
        footStyles: { fillColor: [200, 200, 200], textColor: [0, 0, 0], fontStyle: 'bold' },
        margin: { left: 10, right: 10 },
      });

      yPosition = pdf.lastAutoTable.finalY + 10;
      pdf.setFontSize(12);
      pdf.setTextColor(0, 102, 204);
      pdf.setFont("helvetica", "bold");
      const balance = totalIncome - totalExpense;
      pdf.text(`${balance >= 0 ? 'Profit' : 'Loss'}: LKR ${Math.abs(balance).toFixed(2)}`, 10, yPosition);

      pdf.save(`Finance_Report_${selectedMonth || 'All_Months'}.pdf`);
    }).catch((error) => {
      console.error('Error generating PDF:', error);
    });
  };

  const monthTitle = selectedMonth
    ? new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' })
    : 'All Months';

  return (
    <>
      <Header title="Finance Dashboard" subtitle="Finance Dashboard Management" />
      <div className="p-4 bg-light min-vh-100">
        <div className="d-flex align-items-center mb-4 flex-wrap gap-2 justify-content-between">
          <h2 className="h4 fw-semibold ms-3">{monthTitle}</h2>
          
          <div className="d-flex align-items-center">
            <input
              type="month"
              className="form-control w-50 search-input"
              value={selectedMonth}
              onChange={handleMonthChange}
              placeholder="Select Month (YYYY-MM)"
              style={{ height: '50px' }}
            />
            {/* <button
              className="btn btn-primary"
              onClick={generatePDF}
              style={{
                width: '260px',
                marginLeft: '10px',
                padding: '10px',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                
              }}
            > */}
            <button
  className="btn" // Remove btn-primary
  onClick={generatePDF}
  style={{
    width: '260px',
    marginLeft: '10px',
    padding: '10px',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(48, 30, 136, 0.97)',
    borderColor: 'rgba(30, 21, 74, 0.97)',
    color: '#fff',
    transition: 'background-color 0.3s ease',
    ':hover': {
      backgroundColor: 'rgba(30, 21, 74, 1)'
    }
  }}
>
              <FiDownload /> Download Monthly Report
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded shadow mb-4 d-flex justify-content-center" ref={chartRef}>
          <LineChart
            width={1000}
            height={300}
            data={chartData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            onClick={handleChartClick}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="date"
              stroke="#6b7280"
              label={{ value: selectedMonth ? 'Day' : 'Month', position: 'insideBottom', offset: -5 }}
            />
            <YAxis
              stroke="#6b7280"
              label={{ value: 'Amount (LKR)', angle: -90, position: 'insideLeft', offset: -15 }}
            />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="income" stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="expense" stroke="#dc2626" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </div>

        {selectedDate && (
          <div className="bg-white p-4 rounded shadow mb-4">
            <h3 className="h5 fw-semibold">
              Details for {selectedMonth ? `${selectedMonth}-${selectedDate.padStart(2, '0')}` : selectedDate}
            </h3>
            <AsyncTable />
          </div>
        )}

        <div className="row g-4">
          <div className="col-md-4">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="h5 fw-semibold text-primary">Total Income</h3>
              <p className="fs-4 text-success">LKR {totalIncome.toFixed(2)}</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="h5 fw-semibold text-primary">Total Expense</h3>
              <p className="fs-4 text-danger">LKR {totalExpense.toFixed(2)}</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="h5 fw-semibold text-primary">{totalIncome - totalExpense >= 0 ? 'Profit' : 'Loss'}</h3>
              <p className={`fs-4 ${totalIncome - totalExpense >= 0 ? 'text-success' : 'text-danger'}`}>
                LKR {Math.abs(totalIncome - totalExpense).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="row g-4 mt-4">
          <div className="col-md-6">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="h4 fw-semibold ">All Income</h3>
              <PieChart width={400} height={300}>
                <Pie
                  data={incomePieData}
                  cx={200}
                  cy={150}
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {incomePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <PieLegend />
                <Tooltip />
              </PieChart>
            </div>
          </div>
          <div className="col-md-6">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="h4 fw-semibold ">All Expenses</h3>
              <PieChart width={400} height={300}>
                <Pie
                  data={expensePieData}
                  cx={200}
                  cy={150}
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {expensePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <PieLegend />
                <Tooltip />
              </PieChart>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  function AsyncTable() {
    const [transactions, setTransactions] = useState([]);
    useEffect(() => {
      getSelectedDateDetails().then(setTransactions);
    }, [selectedDate]);

    return (
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Type</th>
            <th>Description</th>
            <th>Amount (LKR)</th>
            <th>Category</th>
            <th>Department</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length > 0 ? (
            transactions.map((item) => (
              <tr key={item._id}>
                <td>{item.type}</td>
                <td>{item.description}</td>
                <td>{item.amount.toFixed(2)}</td>
                <td>{item.category}</td>
                <td>{item.department}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">No transactions found</td>
            </tr>
          )}
        </tbody>
      </table>
    );
  }
};

export default Dashboard;


