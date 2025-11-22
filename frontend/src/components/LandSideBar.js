import React from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import "../styles/landsidebar.css";

const Dashboard = () => {
  const navigate = useNavigate(); // Initialize navigation

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="profile">
          <img src="profile.jpg" alt="Profile" className="profile-img" />
          <h2>John Doe</h2>
          <p>Land & Mining Project Manager</p>
        </div>
        <nav>
          <ul>
            <li>Overview</li>
            <li onClick={() => navigate("/landDashboard")} className="clickable">
              Land Management
            </li>
            <li>Mining Projects</li>
            <li>Reports</li>
          </ul>
        </nav>
      </aside>
    </div>
  );
};

export default Dashboard;
