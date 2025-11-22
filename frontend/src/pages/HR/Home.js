import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { UserPlus, DollarSign, Mail, Trash2 } from 'lucide-react';
import axios from "axios";
import "../../styles/HR/HRhome.css"; // Import the CSS file

function Home() {
  const [employees, setEmployees, setError] = useState([]);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get("http://localhost:5001/employee/getEmp");
      setEmployees(response.data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container px-4 py-8">
        {/* Hero Section */}
        <div className="relative rounded-xl overflow-hidden mb-12 bg-gradient-to-br">
          <div className="absolute inset-0 opacity-10">
            <svg
              className="w-full h-full"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <path d="M0 0 L50 50 L100 0 L100 50 L50 100 L0 50 Z" fill="white" opacity="0.2" />
            </svg>
          </div>

          <div className="relative z-10 p-8 md:p-12 text-white">
            <div className="max-w-3xl mx-auto text-center">
              <span className="inline-block px-3 py-1 mb-4 text-xs font-semibold tracking-wider rounded-full gold-badge">
                MINING HR SOLUTIONS
              </span>

              <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
                <span className="block">CrystalCore</span>
                <span className="font-extrabold bg-clip-text text-transparent bg-gradient-to-r gold-text-shadow">
                  HR Portal
                </span>
              </h1>

              <p className="text-lg md:text-xl opacity-90 max-w-2xl mb-6 mx-auto">
                Efficient crew management for your mining operations with real-time insights and
                powerful analytics.
              </p>

              <div className="hidden md:flex gap-8 mt-8 pt-6 border-t border-white/10 justify-center">
                <div>
                  <div className="text-2xl font-bold">100%</div>
                  <div className="text-sm opacity-80">Compliance</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">24/7</div>
                  <div className="text-sm opacity-80">Support</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">500+</div>
                  <div className="text-sm opacity-80">Crew Members</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold mb-6 blue-text">
            Quick Actions
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <ActionCard
              icon={UserPlus}
              title="Add Crew"
              description="Register new crew members to your mining team"
              to="/addcrew"
            />
            <ActionCard
              icon={DollarSign}
              title="Salary Management"
              description="Manage payroll and process payments"
              to="/salary-management"
            />
            <ActionCard
              icon={Mail}
              title="Messaging"
              description="Communicate with your crew members"
              to="/messaging"
            />
          </div>
        </div>

        {/* Employee Cards */}
        {employees.length > 0 && (
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-8 rounded-full bg-gold"></div>
                  <h2 className="text-2xl font-bold text-blue">Crew Members</h2>
                </div>
                <p className="text-sm text-gray-500 pl-4">
                  Managing {employees.length} active {employees.length === 1 ? "member" : "members"}
                </p>
              </div>

              <div className="relative w-full md:w-72">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search crew members..."
                  className="block w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:border-blue-30 transition-all"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {employees.map((employee) => (
                <div
                  key={employee._id}
                  className="group relative bg-white rounded-xl border border-gray-200 hover:border-blue-30 shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden"
                >
                  <div className="absolute top-3 right-3 z-10">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        employee.status === "Active"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {employee.status || "Active"}
                    </span>
                  </div>

                  <div className="pt-6 px-5 pb-4 flex flex-col items-center">
                    <div className="relative mb-4">
                      <div className="w-20 h-20 rounded-full border-4 border-white shadow-md overflow-hidden">
                        <img
                          src={
                            employee.profilePicture ||
                            "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
                           || "/placeholder.svg"}
                          alt={employee.fullName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-gold text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {employee.role?.substring(0, 3) || "EMP"}
                      </div>
                    </div>

                    <h3 className="font-bold text-gray-900 text-center">{employee.fullName}</h3>
                    <p className="text-sm text-gold font-medium text-center">
                      {employee.role || "Crew Member"}
                    </p>
                  </div>

                  <div className="px-5 pb-5 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Location</span>
                      <span className="text-sm font-medium">{employee.location || "N/A"}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Experience</span>
                      <span className="text-sm font-medium">
                        {employee.experienceYears || "0"} yrs
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Age</span>
                      <span className="text-sm font-medium">{employee.age || "N/A"} yrs</span>
                    </div>
                  </div>

                  <div className="px-5 pb-4 flex justify-between border-t border-gray-100 pt-4">
                    <button
                      onClick={async () => {
                        await axios.delete(`http://localhost:5001/employee/deleteEmp/${employee._id}`);
                        await fetchEmployees();
                      }}
                      className="text-gray-400 hover:text-red-500 transition-colors flex items-center text-sm"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ActionCard({ icon: Icon, title, description, to }) {
  return (
    <Link
      to={to}
      className="group relative bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 overflow-hidden h-full"
    >
      <div className="p-5 h-full flex flex-col">
        <div
          className="p-3 rounded-lg inline-flex mb-4 transition-colors duration-300 blue-bg-light width-fit-content"
        >
          <Icon className="h-6 w-6 blue-icon" />
        </div>
        <h3 className="font-bold text-gray-800 mb-2 blue-text">
          {title}
        </h3>
        <p className="text-gray-600 text-sm flex-grow">{description}</p>
        <div
          className="mt-4 flex items-center text-sm font-medium transition-transform duration-300 group-hover:translate-x-1 text-gold"
        >
          Get started
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ml-1"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

export default Home;