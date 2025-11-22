import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import axios from "axios";
import "../../styles/investor/admindashboard.css"; // Updated CSS file
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const InvestorManagement = () => {
  const [investors, setInvestors] = useState([]);
  const navigate = useNavigate(); // Initialize navigate

  // Fetch all investors
  useEffect(() => {
    const fetchInvestors = async () => {
      try {
        const response = await axios.get("http://localhost:5001/investor/display");
        setInvestors(response.data);
      } catch (err) {
        console.error("Error fetching investors:", err);
        alert("Error fetching investors!");
      }
    };
    fetchInvestors();
  }, []);

  // Delete an investor
  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5001/investor/delete/${id}`);
      alert("Investor deleted!");
      setInvestors((prevInvestors) =>
        prevInvestors.filter((investor) => investor._id !== id)
      );
    } catch (err) {
      console.error("Error deleting investor:", err);
      alert("Error deleting investor!");
    }
  };

  // Navigate to Edit Page
  const handleEdit = (investor) => {
    navigate(`/investoredit/${investor._id}`);
  };

  // Generate and download PDF
  const generatePDF = () => {
    if (!investors || investors.length === 0) {
      alert("No investors data available!");
      return;
    }

    // Create PDF document
    const doc = new jsPDF();

    // Add title
    doc.text("Investor Details Report", 20, 20);

    // Prepare table data
    const tableData = investors.map(investor => [
      investor.name || '-',
      `Rs.${investor.funds || '0'}`,
      investor.contact || '-',
      investor.address || '-'
    ]);

    // Add table using autoTable
    autoTable(doc, {
      startY: 30,
      head: [['Name', 'Funds', 'Contact', 'Address']],
      body: tableData,
      theme: 'grid'
    });

    // Save PDF
    doc.save('investor_details.pdf');
  };

  return (
    <div className="investor-container">
      <div className="investor-header">
        <h2 className="investor-title">Investor Management</h2>
        <button 
          className="pdf-download-btn" 
          onClick={generatePDF}
          disabled={!investors || investors.length === 0}
        >
          <svg 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Download PDF
        </button>
      </div>

      <div className="investor-table-wrapper">
        <table className="investor-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Funds</th>
              <th>Contact</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {investors.map((investor) => (
              <tr key={investor._id}>
                <td>
                  {investor.image ? (
                    <img
                      src={`http://localhost:5001/uploads/${investor.image}`}
                      alt={investor.name}
                      className="investor-image"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  ) : (
                    <span>No Image</span>
                  )}
                </td>
                <td>{investor.name}</td>
                <td>Rs.{investor.funds}</td>
                <td>{investor.contact}</td>
                <td>{investor.address}</td>
                <td>
                  <button
                    className="investor-edit-btn"
                    onClick={() => handleEdit(investor)}
                  >
                    Edit
                  </button>
                  <button
                    className="investor-delete-btn"
                    onClick={() => handleDelete(investor._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {(!investors || investors.length === 0) && (
              <tr>
                <td colSpan="6">No investors found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InvestorManagement;
