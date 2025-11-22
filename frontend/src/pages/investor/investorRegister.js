import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/investor/investorregister.css";

const InvestorRegister = ({ onInvestorAdded }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    funds: "",
    contact: "",
    address: "",
    image: null,
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [editingInvestor, setEditingInvestor] = useState(null);

  // Validation functions
  const validateName = (name) => {
    if (!name.trim()) return "Name is required";
    if (!/^[a-zA-Z\s]*$/.test(name)) return "Name should only contain letters and spaces";
    return "";
  };

  const validateFunds = (funds) => {
    if (!funds) return "Funds amount is required";
    if (isNaN(funds) || parseFloat(funds) <= 0) return "Funds must be a positive number";
    return "";
  };

  const validateContact = (contact) => {
    if (!contact) return "Contact number is required";
    if (!/^\d{10}$/.test(contact)) return "Contact number must be 10 digits";
    return "";
  };

  const validateAddress = (address) => {
    if (!address.trim()) return "Address is required";
    return "";
  };

  const validateForm = () => {
    const newErrors = {
      name: validateName(formData.name),
      funds: validateFunds(formData.funds),
      contact: validateContact(formData.contact),
      address: validateAddress(formData.address),
    };

    if (!editingInvestor && !formData.image) {
      newErrors.image = "Profile image is required";
    }

    setErrors(newErrors);
    return Object.values(newErrors).every(error => error === "");
  };

  // Handle input changes
  const handleChange = (e) => {
    if (e.target.name === "image") {
      const file = e.target.files[0];
      setFormData({ ...formData, image: file });
      
      // Create image preview
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewImage(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setPreviewImage(null);
      }
      // Clear image error when file is selected
      setErrors({ ...errors, image: "" });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
      // Clear the specific field error when user types
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("funds", formData.funds);
    formDataToSend.append("contact", formData.contact);
    formDataToSend.append("address", formData.address);
    if (formData.image) {
      formDataToSend.append("image", formData.image);
    }

    try {
      const url = editingInvestor
        ? `http://localhost:5001/investor/update/${editingInvestor._id}`
        : "http://localhost:5001/investor/add";
        
      const method = editingInvestor ? "put" : "post";
      const res = await axios[method](url, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      alert(editingInvestor ? "Investor updated successfully!" : "Investor added successfully!");
      
      if (onInvestorAdded) {
        onInvestorAdded(res.data, editingInvestor ? "update" : "add");
      }
      
      setEditingInvestor(null);
      setFormData({ name: "", funds: "", contact: "", address: "", image: null });
      setPreviewImage(null);
      setErrors({});
      
      navigate("/customer");
    } catch (err) {
      console.error("Error submitting form:", err);
      alert("Error: " + (err.response?.data?.message || "Something went wrong"));
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel operation
  const handleCancel = () => {
    navigate("/customer");
  };

  return (
    <div className="investor-register-container">
      <h2 className="investor-register-title">
        {editingInvestor ? "Update Investor Profile" : "New Investor Registration"}
      </h2>
      
      <form 
        className="investor-register-form" 
        onSubmit={handleSubmit} 
        encType="multipart/form-data"
      >
        <div className="form-group">
          <label htmlFor="name">Investor Name</label>
          <input 
            type="text" 
            id="name" 
            name="name" 
            placeholder="Enter full name" 
            value={formData.name} 
            onChange={handleChange} 
            className={errors.name ? "error" : ""}
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>
        
        <div className="form-group">
          <label htmlFor="funds">Available Funds (Rs.)</label>
          <input 
            type="number" 
            id="funds" 
            name="funds" 
            placeholder="Enter amount in rupees" 
            value={formData.funds} 
            onChange={handleChange} 
            className={errors.funds ? "error" : ""}
          />
          {errors.funds && <span className="error-message">{errors.funds}</span>}
        </div>
        
        <div className="form-group">
          <label htmlFor="contact">Contact Number</label>
          <input 
            type="text" 
            id="contact" 
            name="contact" 
            placeholder="Enter phone number" 
            value={formData.contact} 
            onChange={handleChange} 
            className={errors.contact ? "error" : ""}
          />
          {errors.contact && <span className="error-message">{errors.contact}</span>}
        </div>
        
        <div className="form-group">
          <label htmlFor="address">Residence Address</label>
          <input 
            type="text" 
            id="address" 
            name="address" 
            placeholder="Enter complete address" 
            value={formData.address} 
            onChange={handleChange} 
            className={errors.address ? "error" : ""}
          />
          {errors.address && <span className="error-message">{errors.address}</span>}
        </div>
        
        <div className="form-group file-input-group">
          <label htmlFor="image">Profile Image</label>
          <input 
            type="file" 
            id="image" 
            name="image" 
            accept="image/*" 
            onChange={handleChange} 
            className={`file-input ${errors.image ? "error" : ""}`}
          />
          <div className="file-input-label">Choose Image</div>
          {errors.image && <span className="error-message">{errors.image}</span>}
        </div>
        
        {previewImage && (
          <div className="image-preview">
            <img src={previewImage} alt="Preview" />
          </div>
        )}
        
        <div className="form-buttons">
          <button 
            type="button" 
            className="investor-register-cancel-btn" 
            onClick={handleCancel}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="investor-register-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="loading-spinner"></span>
            ) : editingInvestor ? (
              "Update Investor"
            ) : (
              "Add Investor"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InvestorRegister;