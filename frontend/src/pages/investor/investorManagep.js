import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../styles/investor/admindashboard.css"; 
import InvestorRegister from "./investorRegister"; 

const InvestorManagement = () => {
  const [investors, setInvestors] = useState([]);

  // Fetch all investors
  useEffect(() => {
    fetchInvestors();
  }, []);

  const fetchInvestors = async () => {
    try {
      const res = await axios.get("http://localhost:5001/investor/display");
      setInvestors(res.data);
    } catch (err) {
      console.error("Error fetching investors:", err);
    }
  };

  // Add or update investor dynamically
  const handleInvestorAdded = (newInvestor, action) => {
    if (action === "add") {
      setInvestors((prev) => [...prev, newInvestor]); // Add to list
    } else {
      setInvestors((prev) =>
        prev.map((investor) =>
          investor._id === newInvestor._id ? newInvestor : investor
        )
      );
    }
  };

  // Delete an investor
  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5001/investor/delete/${id}`);
      alert("Investor deleted!");
      setInvestors((prev) => prev.filter((investor) => investor._id !== id));
    } catch (err) {
      console.error("Error deleting investor:", err);
      alert("Error deleting investor!");
    }
  };

  return (
    <div className="investor-container">
      <h2 className="investor-title">Investor Management</h2>

      {/* Investor Registration Form */}
      <InvestorRegister onInvestorAdded={handleInvestorAdded} />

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
                  <button className="investor-edit-btn" onClick={() => handleInvestorAdded(investor, "update")}>
                    Edit
                  </button>
                  <button className="investor-delete-btn" onClick={() => handleDelete(investor._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {investors.length === 0 && (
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
