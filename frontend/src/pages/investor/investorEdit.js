import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "../../styles/investor/investorEdit.css";

const InvestorEdit = () => {
  const { id } = useParams();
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
  const [currentImage, setCurrentImage] = useState(null);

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

    setErrors(newErrors);
    return Object.values(newErrors).every(error => error === "");
  };

  // Fetch investor data
  useEffect(() => {
    const fetchInvestor = async () => {
      try {
        const response = await axios.get(`http://localhost:5001/investor/display`);
        const investor = response.data.find(inv => inv._id === id);
        
        if (investor) {
          setFormData({
            name: investor.name,
            funds: investor.funds,
            contact: investor.contact,
            address: investor.address,
            image: null
          });
          setCurrentImage(`http://localhost:5001/uploads/${investor.image}`);
        } else {
          alert("Investor not found!");
          navigate("/admindashbord");
        }
      } catch (err) {
        console.error("Error fetching investor details:", err);
        alert("Error fetching investor details!");
      }
    };

    fetchInvestor();
  }, [id, navigate]);

  // Handle input changes
  const handleChange = (e) => {
    if (e.target.name === "image") {
      const file = e.target.files[0];
      setFormData({ ...formData, image: file });
      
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
      await axios.put(`http://localhost:5001/investor/update/${id}`, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Investor updated successfully!");
      navigate("/admindashbord");
    } catch (err) {
      console.error("Error updating investor:", err);
      alert("Error updating investor: " + (err.response?.data?.message || "Something went wrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="investor-edit-container">
      <h2 className="investor-edit-title">Edit Investor Details</h2>
      
      <form 
        className="investor-edit-form" 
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
          <div className="file-input-label">Choose New Image</div>
          {errors.image && <span className="error-message">{errors.image}</span>}
        </div>
        
        <div className="image-container">
          {previewImage ? (
            <div className="image-preview">
              <h4>New Image Preview:</h4>
              <img src={previewImage} alt="Preview" />
            </div>
          ) : currentImage ? (
            <div className="current-image">
              <h4>Current Image:</h4>
              <img src={currentImage} alt="Current" />
            </div>
          ) : null}
        </div>
        
        <div className="form-buttons">
          <button 
            type="button" 
            className="investor-edit-cancel-btn" 
            onClick={() => navigate("/adminDashboard")}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="investor-edit-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="loading-spinner"></span>
            ) : (
              "Update Investor"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InvestorEdit;