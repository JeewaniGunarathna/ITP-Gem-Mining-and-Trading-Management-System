import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AlertProvider } from "./context/AlertContext";
import { EmployeeProvider } from "./context/EmployeeContext"; // 🛠️ Added

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages
import Home from "./pages/Home";
import Dashboard from "./pages/land/Dashboard";
import LandDashboard from "./pages/land/landDashboard";
import LandForm from "./pages/land/LandForm";
import LandDetailsPage from "./pages/land/LandDetailsPage";
import LandList from "./pages/land/landlist";
import LandUpdateForm from "./pages/land/LandUpdateForm";
import Overview from "./pages/land/Overview";
import GetStartedPage from "./pages/GetStart";
import SignUpPage from "./pages/SignupPage";
import LogInPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import HomePage from "./pages/Homepage";
import MiningProjectForm from "./pages/MiningProjectForm";
import AddMachine from "./pages/machine/AddMachine";
import AddSupplier from "./pages/supplier/AddSupplier";
import MachineDetails from "./pages/machine/MachineDetails";
import MachineDashboard from "./pages/machine/MachineDashboard";
import UpdateMachine from "./pages/machine/UpdateMachine";
import ViewMachine from "./pages/machine/ViewMachine";
import SupplierDetails from "./pages/supplier/SupplierDetails";
import UpdateSupplier from "./pages/supplier/UpdataSupplier";
import Customer from "./pages/investor/customer";
import InvestorRegister from "./pages/investor/investorRegister";
import InvestorManagep from "./pages/investor/investorManagep";
import AdminDashboard from "./pages/investor/adminDashbord";
import AdminLogin from "./pages/investor/adminLogin";
import InvestorEdit from "./pages/investor/investorEdit";
import InvestorRules from "./pages/investor/investorRules";
import FinancialDashboard from "./pages/finance/Dashboard";
import Expenses from "./pages/finance/Expenses";
import Incomes from "./pages/finance/Incomes";
import Bankbook from "./pages/finance/Bankbook";
import Salary from "./pages/finance/Salary";
import Peticash from "./pages/finance/PETICash";
import Piticash from "./pages/finance/PITICash";
import Summary from "./pages/finance/Summary";
import FinanceLayout from "./pages/finance/FinanceLayout";
import HRHome from "./pages/HR/Home";
import AddCrew from "./pages/HR/AddCrew";
import Messaging from "./pages/HR/Messaging";
import SalaryManagement from "./pages/HR/SalaryManagement";

function App() {
  return (
    <AlertProvider>
      <EmployeeProvider> {/* 🛠️ Wrap everything inside EmployeeProvider */}
        <Router>
          <Routes>
            <Route path="/home" element={<Home />} />
            <Route path="/landDashboard" element={<LandDashboard />} />
            <Route path="/landform" element={<LandForm />} />
            <Route path="/get-started" element={<GetStartedPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/login" element={<LogInPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/landdetails/:id" element={<LandDetailsPage />} />
            <Route path="/landlist" element={<LandList />} />
            <Route path="/homepage" element={<HomePage />} />
            <Route path="/landupdate/:id" element={<LandUpdateForm />} />
            <Route path="/overview" element={<Overview />} />

            {/* Dashboard with nested routes */}
            <Route path="/dashboard" element={<Dashboard />}>
              <Route path="overview" element={<Overview />} />
              <Route path="landDashboard" element={<LandDashboard />} />
              <Route path="miningprojectform" element={<MiningProjectForm />} />
            </Route>

            <Route path="/add-machine" element={<AddMachine />} />
            <Route path="/add-supplier" element={<AddSupplier />} />
            <Route path="/machine-details" element={<MachineDetails />} />
            <Route path="/machine-dashboard" element={<MachineDashboard />} />
            <Route path="/update-machine/:id" element={<UpdateMachine />} />
            <Route path="/view-machine/:id" element={<ViewMachine />} />
            <Route path="/supplier-details" element={<SupplierDetails />} />
            <Route path="/update-supplier/:id" element={<UpdateSupplier />} />

            <Route path="/customer" element={<Customer />} />
            <Route path="/investorRegister" element={<InvestorRegister />} />
            <Route path="/investorManagep" element={<InvestorManagep />} />
            <Route path="/adminDashboard" element={<AdminDashboard />} />
            <Route path="/adminLogin" element={<AdminLogin />} />
            <Route path="/investorEdit/:id" element={<InvestorEdit />} />
            <Route path="/investorRules" element={<InvestorRules />} />

            {/* Finance section */}
            <Route path="/finance" element={<FinanceLayout />}>
              <Route path="financeDashboard" element={<FinancialDashboard />} />
              <Route path="incomes" element={<Incomes />} />
              <Route path="expenses" element={<Expenses />} />
              <Route path="balance-sheet" element={<Summary />} />
              <Route path="salary" element={<Salary />} />
              <Route path="bankbook" element={<Bankbook />} />
              <Route path="piti" element={<Piticash />} />
              <Route path="peti" element={<Peticash />} />
            </Route>

            <Route path="/hrhome" element={<HRHome />} />
            <Route path="/addcrew" element={<AddCrew />} />
            <Route path="/messaging" element={<Messaging />} />
            <Route path="/salary-management" element={<SalaryManagement />} />
            {/* Add more routes as needed */}

          </Routes>
          <ToastContainer /> {/* 🛠️ ToastContainer should be inside Router */}
        </Router>
      </EmployeeProvider>
    </AlertProvider>
  );
}

export default App;
