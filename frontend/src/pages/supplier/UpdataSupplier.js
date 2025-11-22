
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import MachineSidebar from '../../components/MachineSidebar';
import axios from 'axios';
import '../../styles/supplier/UpdateSupplier.css';

function UpdateSupplier() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [supplier, setSupplier] = useState(location.state?.supplier || {});
  const [errors, setErrors] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
  });

  useEffect(() => {
    if (!supplier.name) {
      axios.get(`http://localhost:5001/supplier/get-suppliers/${id}`)
        .then(response => setSupplier(response.data))
        .catch(error => console.error("Failed to fetch supplier", error));
    }
  }, [id, supplier.name]);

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

    const errorMsg = validate(name, value);
    setErrors({ ...errors, [name]: errorMsg });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Final validation before submit
    const newErrors = {
      name: validate('name', supplier.name),
      phone: validate('phone', supplier.phone),
      email: validate('email', supplier.email),
      location: validate('location', supplier.location),
    };

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some(msg => msg !== '');
    if (hasErrors) {
      alert('Please correct the errors before submitting');
      return;
    }

    try {
      await axios.put(`http://localhost:5001/supplier/update-supplier/${id}`, supplier);
      navigate("/supplierDetails");
    } catch (error) {
      if (
        error.response &&
        error.response.status === 400 &&
        error.response.data.message === 'Supplier name already exists'
      ) {
        setErrors(prev => ({ ...prev, name: 'Supplier name already exists' }));
      } else {
        alert("Failed to update supplier");
      }
      console.error(error);
    }
  };

  return (
    <div className='update-supplier-container'>
      <div className='sidebar'>
        <MachineSidebar />
      </div>

      <div className='formcontainer'>
        <form onSubmit={handleSubmit}>
          <h1>Update Supplier</h1>

          <div>
            <label>Supplier Name</label>
            <input
              type="text"
              name="name"
              value={supplier.name}
              placeholder='Enter supplier name'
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
              value={supplier.phone}
              placeholder='Enter phone number'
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
              value={supplier.email}
              placeholder='Enter email'
              autoComplete='off'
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
              value={supplier.location}
              placeholder='Enter address'
              autoComplete='off'
              onChange={handleChange}
              required
            />
            {errors.location && <span className="error">{errors.location}</span>}
          </div>

          <button className='update-supplier-btn' type="submit">Update Supplier</button>
          <button
            type="button"
            className='go-back-btn-supplier'
            onClick={() => navigate('/supplier-details')}
          >
            Go Back
          </button>
        </form>
      </div>
    </div>
  );
}

export default UpdateSupplier;



