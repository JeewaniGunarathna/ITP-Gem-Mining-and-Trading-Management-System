import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useEmployee } from "../../context/EmployeeContext";
import DatePicker from "react-datepicker";
import Select from "react-select";
import { toast } from "react-toastify";
import { Briefcase, User, ChevronDown, MapPin } from 'lucide-react';
import "react-datepicker/dist/react-datepicker.css";
import "../../styles/HR/addcrew.css"; // Import the CSS file
import axios from "axios";

const ROLES = [
  { value: "miner", label: "Miner" },
  { value: "supervisor", label: "Supervisor" },
  { value: "geologist", label: "Geologist" },
  { value: "security", label: "Security" },
];

const SKILLS = [
  { value: "heavy_machinery", label: "Heavy Machinery Operator" },
  { value: "gem_identification", label: "Gem Identification" },
  { value: "blasting", label: "Blasting Expert" },
  { value: "first_aid", label: "First Aid Certified" },
  { value: "safety_inspector", label: "Safety Inspector" },
];

const LOCATIONS = [
  { value: "rathnapura", label: "Rathnapura" },
  { value: "colombo", label: "Colombo" },
  { value: "kandy", label: "Kandy" },
  { value: "galle", label: "Galle" },
  { value: "anuradhapura", label: "Anuradhapura" },
];

// Age calculation function
function calculateAge(dateOfBirth) {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
}

function AddCrew() {
  const navigate = useNavigate();
  const { addEmployee } = useEmployee();
  const [formData, setFormData] = useState({
    fullName: "",
    dateOfBirth: new Date(),
    gender: "male",
    contactNumber: "",
    role: null,
    specialSkills: [],
    profilePicture: null,
    experienceYears: "",
    location: null,
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    // Full Name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
      isValid = false;
    } else if (formData.fullName.length < 3) {
      newErrors.fullName = "Name must be at least 3 characters";
      isValid = false;
    } else if (!/^[a-zA-Z\s]+$/.test(formData.fullName)) {
      newErrors.fullName = "Name can only contain letters and spaces";
      isValid = false;
    }

    // Date of Birth validation
    const age = calculateAge(formData.dateOfBirth);
    if (age < 18) {
      newErrors.dateOfBirth = "Employee must be at least 18 years old";
      isValid = false;
    } else if (age > 70) {
      newErrors.dateOfBirth = "Employee age cannot exceed 70 years";
      isValid = false;
    }

    // Contact Number validation
    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = "Contact number is required";
      isValid = false;
    } else if (!/^(\+94|0)[0-9]{9}$/.test(formData.contactNumber)) {
      newErrors.contactNumber = "Please enter a valid Sri Lankan phone number";
      isValid = false;
    }

    // Role validation
    if (!formData.role) {
      newErrors.role = "Role is required";
      isValid = false;
    }

    // Experience validation
    if (!formData.experienceYears) {
      newErrors.experienceYears = "Experience is required";
      isValid = false;
    } else if (isNaN(formData.experienceYears) || formData.experienceYears < 0) {
      newErrors.experienceYears = "Experience must be a positive number";
      isValid = false;
    } else if (formData.experienceYears > 50) {
      newErrors.experienceYears = "Experience cannot exceed 50 years";
      isValid = false;
    } else if (formData.experienceYears > age - 18) {
      newErrors.experienceYears = "Experience cannot exceed possible working years (age - 18)";
      isValid = false;
    }

    // Location validation
    if (!formData.location) {
      newErrors.location = "Location is required";
      isValid = false;
    }

    // Profile picture validation (optional but check type if provided)
    if (formData.profilePicture && !formData.profilePicture.startsWith("data:image")) {
      newErrors.profilePicture = "Invalid image format";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const age = calculateAge(formData.dateOfBirth);

    const employee = {
      ...formData,
      role: formData.role.label,
      specialSkills: formData.specialSkills.map((skill) => skill.label),
      profilePicture:
        formData.profilePicture ||
        "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png",
      experienceYears: parseInt(formData.experienceYears) || 0,
      location: formData.location.label,
      dateOfBirth: formData.dateOfBirth.toISOString().split("T")[0], // Store as string
      age, // Add calculated age
    };

    try {
      const response = await axios.post("http://localhost:5001/employee/addEmp", employee);

      if (response.status === 201) {
        toast.success("Employee added successfully!");
        navigate("/hrhome");
      } else {
        toast.error("Something went wrong!");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to add employee");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      if (!file.type.match("image.*")) {
        setErrors({ ...errors, profilePicture: "Please upload an image file" });
        return;
      }
      
      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setErrors({ ...errors, profilePicture: "Image size should be less than 2MB" });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, profilePicture: reader.result }));
        setErrors({ ...errors, profilePicture: "" });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add New Crew Member</h1>
          <p className="mt-2 text-sm text-gray-600">
            Fill in the details to register a new mining crew member
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                <div className="flex flex-col items-center">
                  <div className="relative mb-4">
                    <div className="w-32 h-32 border-4 border-white rounded-full shadow-md overflow-hidden">
                      <img
                        src={formData.profilePicture || "https://via.placeholder.com/150"}
                        alt="Profile preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <label className="absolute -bottom-2 right-2 bg-primary text-white p-2 rounded-full cursor-pointer hover:bg-primary/90 transition-colors">
                      <User className="h-4 w-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <span className="text-sm text-gray-500">Click the icon to upload photo</span>
                  {errors.profilePicture && (
                    <p className="mt-1 text-sm text-red-600">{errors.profilePicture}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                    className={`w-full px-4 py-2.5 border ${
                      errors.fullName ? "border-red-500" : "border-gray-300"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition`}
                    required
                    placeholder="John Smith"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-sm text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Birth
                  </label>
                  <DatePicker
                    selected={formData.dateOfBirth}
                    onChange={(date) => setFormData((prev) => ({ ...prev, dateOfBirth: date }))}
                    className={`w-full px-4 py-2.5 border ${
                      errors.dateOfBirth ? "border-red-500" : "border-gray-300"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition`}
                    dateFormat="MMMM d, yyyy"
                    showYearDropdown
                    dropdownMode="select"
                    maxDate={new Date()}
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Age: {calculateAge(formData.dateOfBirth)} years
                  </p>
                  {errors.dateOfBirth && (
                    <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth}</p>
                  )}
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.contactNumber}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, contactNumber: e.target.value }))
                    }
                    className={`w-full px-4 py-2.5 border ${
                      errors.contactNumber ? "border-red-500" : "border-gray-300"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition`}
                    required
                    placeholder="+94 76 123 4567"
                  />
                  {errors.contactNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.contactNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={formData.role}
                    onChange={(selected) => setFormData((prev) => ({ ...prev, role: selected }))}
                    options={ROLES}
                    className={`react-select-container ${
                      errors.role ? "react-select--error" : ""
                    }`}
                    classNamePrefix="react-select"
                    placeholder="Select role..."
                    required
                  />
                  {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Experience (Years) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={formData.experienceYears}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, experienceYears: e.target.value }))
                        }
                        className={`w-full px-4 py-2.5 border ${
                          errors.experienceYears ? "border-red-500" : "border-gray-300"
                        } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition`}
                        required
                        placeholder="5"
                      />
                      <Briefcase className="absolute right-3 top-3 h-5 w-5 text-gray-400" />
                    </div>
                    {errors.experienceYears && (
                      <p className="mt-1 text-sm text-red-600">{errors.experienceYears}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Select
                        value={formData.location}
                        onChange={(selected) =>
                          setFormData((prev) => ({ ...prev, location: selected }))
                        }
                        options={LOCATIONS}
                        className={`react-select-container ${
                          errors.location ? "react-select--error" : ""
                        }`}
                        classNamePrefix="react-select"
                        placeholder="Select location..."
                        required
                      />
                      <MapPin className="absolute right-3 top-3 h-5 w-5 text-gray-400 pointer-events-none" />
                    </div>
                    {errors.location && (
                      <p className="mt-1 text-sm text-red-600">{errors.location}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <div className="grid grid-cols-3 gap-3">
                    {["male", "female", "other"].map((gender) => (
                      <label
                        key={gender}
                        className={`flex items-center justify-center px-4 py-2 border rounded-lg cursor-pointer transition-colors ${
                          formData.gender === gender
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        <input
                          type="radio"
                          value={gender}
                          checked={formData.gender === gender}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, gender: e.target.value }))
                          }
                          className="hidden"
                        />
                        {gender.charAt(0).toUpperCase() + gender.slice(1)}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Skills
                  </label>
                  <Select
                    isMulti
                    value={formData.specialSkills}
                    onChange={(selected) =>
                      setFormData((prev) => ({ ...prev, specialSkills: selected || [] }))
                    }
                    options={SKILLS}
                    className="react-select-container"
                    classNamePrefix="react-select"
                    placeholder="Select skills..."
                    closeMenuOnSelect={false}
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-between">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="px-6 py-2.5 text-gray-700 hover:text-gray-900 flex items-center"
              >
                <ChevronDown className="h-5 w-5 transform rotate-90 mr-1" />
                Back to Dashboard
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium flex items-center shadow-sm hover:shadow-md transition"
              >
                <User className="h-5 w-5 mr-2" />
                Add Crew Member
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddCrew;