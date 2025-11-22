import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; 
import "../../styles/investor/adminlogin.css"; // Updated CSS filename for clarity

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Handle Input Changes
  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  // Handle Login
  const handleSubmit = (e) => {
    e.preventDefault();

    const adminUser = {
      username: "admin",
      password: "123",
    };

    if (credentials.username === adminUser.username && credentials.password === adminUser.password) {
      alert("Login Successful!");
      navigate("/adminDashboard"); // Redirect to the dashboard (fixed typo)
    } else {
      setError("Invalid Username or Password");
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-box">
        <h2>Admin Login</h2>
        {error && <p className="admin-login-error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="admin-login-input-group">
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={credentials.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="admin-login-input-group">
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={credentials.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="admin-login-button">Login</button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
