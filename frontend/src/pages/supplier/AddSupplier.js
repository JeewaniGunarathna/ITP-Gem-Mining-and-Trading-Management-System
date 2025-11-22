
import React, { useState } from 'react';
import MachineSidebar from '../../components/MachineSidebar';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../../styles/supplier/AddSupplier.css';

function AddSupplier() {
  const [supplier, setSupplier] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
  });

  const [errors, setErrors] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
  });

  const navigate = useNavigate();

  const validate = (name, value) => {
    switch (name) {
      case 'name':
        return /^[A-Za-z\s]+$/.test(value)
          ? ''
          : 'Name should contain only English letters';
      case 'phone':
        return /^0\d{9}$/.test(value)
          ? ''
          : 'Phone must start with 0 and be exactly 10 digits';
      case 'email':
        return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
          ? ''
          : 'Invalid email format';
      case 'location':
        return value.trim() !== '' ? '' : 'Location is required';
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSupplier({ ...supplier, [name]: value });

    // Do not run validation for duplicate name in real-time
    const errorMsg = validate(name, value);
    setErrors({ ...errors, [name]: errorMsg });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all fields
    const newErrors = {
      name: validate('name', supplier.name),
      phone: validate('phone', supplier.phone),
      email: validate('email', supplier.email),
      location: validate('location', supplier.location),
    };

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some((msg) => msg !== '');
    if (hasErrors) {
      alert('Please correct the errors before submitting');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5001/supplier/add-supplier', supplier);
      if (response.status === 200) {
        navigate("/supplierDetails");
      }
    } catch (error) {
      if (
        error.response &&
        error.response.status === 400 &&
        error.response.data.message === 'Supplier name already exists'
      ) {
        setErrors((prev) => ({
          ...prev,
          name: 'Supplier name already exists',
        }));
      } else {
        alert('Failed to add supplier');
      }
      console.error(error);
    }
  };

  return (
    <div className='add-supplier-container'>
      <MachineSidebar />
      <div className='formcontainer'>
        <form onSubmit={handleSubmit}>
          <h1>Add Supplier</h1>

          <div>
            <label>Supplier Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter supplier name"
              value={supplier.name}
              autoComplete='off'
              onChange={handleChange}
              required
            />
            {errors.name && <span className="error">{errors.name}</span>}
          </div>

          <div>
            <label>Phone Number</label>
            <input
              type="text"
              name="phone"
              placeholder="Enter phone number"
              value={supplier.phone}
              autoComplete='off'
              onChange={handleChange}
              required
            />
            {errors.phone && <span className="error">{errors.phone}</span>}
          </div>

          <div>
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter email"
              autoComplete='off'
              value={supplier.email}
              onChange={handleChange}
              required
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div>
            <label>Location</label>
            <input
              type="text"
              name="location"
              placeholder="Enter address"
              autoComplete='off'
              value={supplier.location}
              onChange={handleChange}
              required
            />
            {errors.location && <span className="error">{errors.location}</span>}
          </div>

          <button className='add-supplier-btn' type="submit">Add Supplier</button>
          <button
            type="button"
            className='go-back-btn-supplier'
            onClick={() => navigate('/supplierDetails')}
          >
            Go Back
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddSupplier;



