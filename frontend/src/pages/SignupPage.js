import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/signup.css";

const SignUpC = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    address: {
      street: "",
      city: "",
      country: "",
    },
    userRole: "",
    agreementAccepted: false,
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.startsWith("address.")) {
      const field = name.split(".")[1];
      setFormData((prevData) => ({
        ...prevData,
        address: {
          ...prevData.address,
          [field]: value,
        },
      }));
    } else {
      setFormData({
        ...formData,
        [name]: type === "checkbox" ? checked : value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:5001/user/signup", {
        ...formData,
      });

      alert(response.data.message);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-box">
        <h1>Sign Up for <span>CrystalCore</span></h1>
        <p>Create your account to start your gem mining journey.</p>

        {error && <p style={{ color: "red", fontWeight: "bold" }}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="input-row">
            <div className="input-group">
              <label>Full Name</label>
              <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="input-row">
            <div className="input-group">
              <label>Password</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label>Confirm Password</label>
              <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
            </div>
          </div>

          <div className="input-row">
            <div className="input-group">
              <label>Phone Number</label>
              <input type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label>User Role</label>
              <select name="userRole" value={formData.userRole} onChange={handleChange} required>
                <option value="">Select a role</option>
                <option value="Investor">Investor</option>
                <option value="Investor">Investor</option>
                <option value="FinanceManager">Finance Manager</option>
                <option value="Worker">Worker</option>
                <option value="MachineResourceManager">Machine Resource Manager</option>
                <option value="InvestorManager">Investor Manager</option>
                <option value="HR">HR Employee</option>
              </select>
            </div>
          </div>

          <div className="input-row">
            <div className="input-group">
              <label>Street</label>
              <input type="text" name="address.street" value={formData.address.street} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label>City</label>
              <input type="text" name="address.city" value={formData.address.city} onChange={handleChange} required />
            </div>
          </div>

          <div className="input-row">
            <div className="input-group">
              <label>Country</label>
              <input type="text" name="address.country" value={formData.address.country} onChange={handleChange} required />
            </div>
          </div>

          <div className="input-group checkbox-group">
            <input type="checkbox" name="agreementAccepted" checked={formData.agreementAccepted} onChange={handleChange} required />
            <label>I agree to the terms and conditions</label>
          </div>

          <button type="submit" className="signup-btn">Sign Up</button>
        </form>

        <p className="signin-text">
          Already have an account? <Link to="/login" className="signin-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default SignUpC;
