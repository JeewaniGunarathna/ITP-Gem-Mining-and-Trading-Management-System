import { useState } from "react";

const LandForm = ({ onLandAdded }) => {
    const [formData, setFormData] = useState({
        name: "",
        location: "",
        area: "",
        soilType: "",
        status: "Available",
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const response = await fetch("http://localhost:5000/api/lands", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
        });

        if (response.ok) {
            alert("Land Added Successfully!");
            setFormData({ name: "", location: "", area: "", soilType: "", status: "Available" });
            onLandAdded(); // Refresh list
        } else {
            alert("Error adding land");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="land-form">
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Land Name" required />
            <input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="Location" required />
            <input type="number" name="area" value={formData.area} onChange={handleChange} placeholder="Area (sq meters)" required />
            <input type="text" name="soilType" value={formData.soilType} onChange={handleChange} placeholder="Soil Type" required />
            <button type="submit">Add Land</button>
        </form>
    );
};

export default LandForm;
