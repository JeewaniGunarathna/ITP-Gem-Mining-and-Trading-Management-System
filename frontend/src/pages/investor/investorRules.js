import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/investor/customer.css"; // Updated CSS filename for clarity

const Investors = () => {
  const navigate = useNavigate();
  const [investors, setInvestors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch investors data from the API
  useEffect(() => {
    axios
      .get("http://localhost:5001/investor/display")
      .then((res) => setInvestors(res.data))
      .catch((err) => console.error("Error fetching investors:", err));
  }, []);

  // Navigation handler functions
  const handleRegisterNew = () => {
    navigate("/investorregister");
  };

  const handleViewInvestors = () => {
    navigate("/customer");
  };

  const handleLoginAdmin = () => {
    navigate("/adminLogin");
  };

  const handleHomeNav = () => {
    navigate("/");
  };

  const handleLandsNav = () => {
    navigate("/lands");
  };

  const handleMachineNav = () => {
    navigate("/machine");
  };

  const handleInvestorsNav = () => {
    navigate("/investors");
  };

  const handleJoinNewInvestor = () => {
    navigate("/investorregister");
  };
  
  const handleInvestorRules = () => {
    navigate("/investorrules");
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Filter investors based on search term
  const filteredInvestors = investors.filter((investor) =>
    investor.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle invite button click
  const handleInvite = (investorId) => {
    // Implement invite functionality here
    console.log(`Inviting investor with ID: ${investorId}`);
    alert(`Invitation sent to investor!`);
  };

  return (
    <div className="investors-container">
      {/* Sidebar */}
      <aside className="investors-sidebar">
        <h1 className="investors-logo">Crystal Core</h1>
        <nav className="investors-sidebar-menu">
          <button onClick={handleRegisterNew}>Register new</button>
          <button onClick={handleViewInvestors}>View Investors</button>
          <button onClick={handleLoginAdmin}>Login Admin</button>
          <button onClick={handleInvestorRules}>Investor rules</button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="investors-content">
        <header className="investors-top-bar">
          <nav className="investors-nav-links">
            <a href="#" onClick={(e) => { e.preventDefault(); handleHomeNav(); }}>Home</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleLandsNav(); }}>Lands</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleMachineNav(); }}>Machine</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleInvestorsNav(); }}>Investors</a>
          </nav>
        </header>

        <section className="investors-search-section">
          <h2>Investors Rules</h2>
          <button className="investors-join-btn" onClick={handleJoinNewInvestor}>
            Join New Investor
          </button>
        </section>

        {/* Investor Rules */}
        <section className="investor-rules-section">
          <div className="investor-rules-container">
            <h3 className="rules-title">📜 General Rules for Investor Registration</h3>
            
            <div className="rule-category">
              <h4>1️⃣ Eligibility Criteria</h4>
              <ul>
                <li>✔ The investor must be 18 years or older.</li>
                <li>✔ Must provide valid identification (e.g., National ID, Passport, or Driver's License).</li>
                <li>✔ Must have a minimum investment amount (if applicable).</li>
                <li>✔ Should not have a history of fraudulent financial activities.</li>
              </ul>
            </div>

            <div className="rule-category">
              <h4>2️⃣ Required Information</h4>
              <ul>
                <li>✔ Full Name – Must match the name on official documents.</li>
                <li>✔ Funds (Investment Amount) – Must meet the minimum required amount (if applicable).</li>
                <li>✔ Contact Number – Should be a valid, reachable number.</li>
                <li>✔ Address – Must be a complete, valid residential/business address.</li>
                <li>✔ Image Upload – A clear passport-sized photo (JPG/PNG format, under 2MB).</li>
              </ul>
            </div>

            <div className="rule-category">
              <h4>3️⃣ Contact & Verification</h4>
              <ul>
                <li>✔ The system must verify the contact number (via OTP or manual verification).</li>
                <li>✔ The investor should provide a valid email for communication.</li>
                <li>✔ Proof of address (utility bill, bank statement) may be required.</li>
              </ul>
            </div>

            <div className="rule-category">
              <h4>4️⃣ Financial & Legal Compliance</h4>
              <ul>
                <li>✔ Investors must declare the source of funds (for legal compliance).</li>
                <li>✔ The system should check for anti-money laundering (AML) compliance.</li>
                <li>✔ Must agree to terms & conditions before completing registration.</li>
              </ul>
            </div>

            <div className="rule-category">
              <h4>5️⃣ System Behavior & Restrictions</h4>
              <ul>
                <li>✔ Duplicate registrations are not allowed (unique phone/email verification).</li>
                <li>✔ Investors cannot edit funds directly after registration (requires admin approval).</li>
                <li>✔ If an investor wants to update details, they must submit a formal request.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Investors;