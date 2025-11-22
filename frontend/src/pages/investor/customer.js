import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/investor/customer.css"; 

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
    navigate("/investorRegister");
  };
  
  const handleInvestorRules = () => {
    navigate("/investorRules");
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
        <div className="investors-sidebar-menu">
          <button onClick={handleRegisterNew} className="sidebar-btn">Register new</button>
          <button onClick={handleViewInvestors} className="sidebar-btn">View Investors</button>
          <button onClick={handleLoginAdmin} className="sidebar-btn">Login Admin</button>
          <button onClick={handleInvestorRules} className="sidebar-btn">Investor rules</button>
        </div>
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
          <h2 className="find-investors-title">Find Investors</h2>
          <div className="investors-search-bar">
            <input 
              type="text" 
              placeholder="Search by name" 
              value={searchTerm}
              onChange={handleSearchChange}
            />
            <button className="search-btn">🔍</button>
          </div>
          <button className="investors-join-btn" onClick={handleJoinNewInvestor}>
            Join New Investor
          </button>
        </section>

        {/* Investor Cards */}
        <section className="investors-list">
          {filteredInvestors.length > 0 ? (
            filteredInvestors.map((investor) => (
              <div className="investors-card" key={investor._id}>
                <div className="investor-image-container">
                  {investor.image ? (
                    <img 
                      src={`http://localhost:5001/uploads/${investor.image}`} 
                      alt={investor.name} 
                      className="investor-image" 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/100";
                      }}
                    />
                  ) : (
                    <img src="https://via.placeholder.com/100" alt="Default" className="investor-image" />
                  )}
                </div>
                <p className="investor-detail"><strong>Name:</strong> {investor.name}</p>
                <p className="investor-detail"><strong>Funds:</strong> Rs.{investor.funds}</p>
                <button 
                  className="investors-invite-btn" 
                  onClick={() => handleInvite(investor._id)}
                >
                  Invite
                </button>
              </div>
            ))
          ) : (
            <div className="no-investors-message">
              {searchTerm ? "No investors found matching your search." : "Loading investors..."}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Investors;
