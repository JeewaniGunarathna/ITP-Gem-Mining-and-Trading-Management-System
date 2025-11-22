// src/context/AlertContext.jsx
import React, { createContext, useContext, useState } from 'react';
import { FaCheck, FaTimes, FaExclamation } from 'react-icons/fa';

const AlertContext = createContext();

export const AlertProvider = ({ children }) => {
  const [alert, setAlert] = useState(null);

  const showAlert = (message, alertType) => {
    setAlert({ message, alertType });
    // Auto-hide after 3 seconds
    setTimeout(() => {
      setAlert(null);
    }, 3000);
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      {alert && <Alert message={alert.message} alertType={alert.alertType} />}
    </AlertContext.Provider>
  );
};

// Custom hook to use the alert
export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

// Alert Component
const Alert = ({ message, alertType }) => {
  const getStyles = () => {
    switch (alertType) {
      case 'success':
        return { bgColor: '#d4edda', textColor: '#155724', icon: <FaCheck /> };
      case 'error':
        return { bgColor: '#f8d7da', textColor: '#721c24', icon: <FaTimes /> };
      case 'warning':
        return { bgColor: '#fff3cd', textColor: '#856404', icon: <FaExclamation /> };
      default:
        return { bgColor: '#d4edda', textColor: '#155724', icon: <FaCheck /> };
    }
  };

  const { bgColor, textColor, icon } = getStyles();

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        backgroundColor: bgColor,
        color: textColor,
        padding: '15px 20px',
        borderRadius: '5px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        zIndex: 2000,
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
      }}
    >
      {icon}
      <span>{message}</span>
    </div>
  );
};