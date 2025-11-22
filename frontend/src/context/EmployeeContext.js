// EmployeeContext.jsx
import { createContext, useContext, useState } from 'react';

const EmployeeContext = createContext();

export function useEmployee() {
  return useContext(EmployeeContext);
}

export function EmployeeProvider({ children }) {
  const [employees, setEmployees] = useState([
    {
      id: 1,
      fullName: 'John Doe',
      role: 'Mining Engineer',
      contactNumber: '0771234567',
      profilePicture: '',
      location: 'Colombo',
      experienceYears: 5
    },
    {
      id: 2,
      fullName: 'Jane Smith',
      role: 'Geologist',
      contactNumber: '0777654321',
      profilePicture: '',
      location: 'Kandy',
      experienceYears: 3
    }
  ]);

  const [salaryRecords, setSalaryRecords] = useState([]);

  const addEmployee = (employee) => {
    setEmployees([...employees, { ...employee, id: Date.now() }]);
  };

  const deleteEmployee = (id) => {
    setEmployees(employees.filter(emp => emp.id !== id));
  };

  const addSalaryRecord = (record) => {
    setSalaryRecords([...salaryRecords, { ...record, id: Date.now() }]);
  };

  const deleteSalaryRecord = (id) => {
    setSalaryRecords(salaryRecords.filter(record => record.id !== id));
  };

  return (
    <EmployeeContext.Provider value={{
      employees,
      addEmployee,
      deleteEmployee,
      salaryRecords,
      addSalaryRecord,
      deleteSalaryRecord
    }}>
      {children}
    </EmployeeContext.Provider>
  );
}