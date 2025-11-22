import { useState } from "react";

const AddLandForm = () => {
    const [formData, setFormData] = useState({
        landName: "",
        latitude: "",
        longitude: "",
        areaSize: "",
        soilType: "",
        gemTypes: "",
        status: "",
        image: null
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setFormData({ ...formData, image: e.target.files[0] });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
    
        Object.keys(formData).forEach((key) => {
            if (key === "gemTypes") {
                data.append(key, formData[key].split(",")); // Ensure gemTypes is an array
            } else {
                data.append(key, formData[key]);
            }
        });
    
        const response = await fetch("http://localhost:5001/land/addLand", {
            method: "POST",
            body: data
        });
    
        const result = await response.json();

        // Show alert based on response
        if (response.ok) {
            alert("Land added successfully!");  // Success message
        } else {
            alert(result.error || "Something went wrong. Please try again.");  // Error message
        }
    };
    

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Add Land</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
                <label style={styles.label}>Land Name:</label>
                <input type="text" name="landName" placeholder="Land Name" onChange={handleChange} required style={styles.input} />

                <label style={styles.label}>Latitude:</label>
                <input type="number" name="latitude" placeholder="Latitude" onChange={handleChange} required step="any" style={styles.input} />

                <label style={styles.label}>Longitude:</label>
                <input type="number" name="longitude" placeholder="Longitude" onChange={handleChange} required step="any" style={styles.input} />

                <label style={styles.label}>Area Size:</label>
                <input type="number" name="areaSize" placeholder="Area Size" onChange={handleChange} required style={styles.input} />

                <label style={styles.label}>Soil Type:</label>
                <input type="text" name="soilType" placeholder="Soil Type" onChange={handleChange} required style={styles.input} />

                <label style={styles.label}>Gem Types (comma separated):</label>
                <input type="text" name="gemTypes" placeholder="Gem Types" onChange={handleChange} required style={styles.input} />

                <label style={styles.label}>Status:</label>
                <input type="text" name="status" placeholder="Status" onChange={handleChange} required style={styles.input} />

                <label style={styles.label}>Upload Image:</label>
                <input type="file" accept="image/*" onChange={handleFileChange} required style={styles.fileInput} />

                <button type="submit" style={styles.button}>Add Land</button>
            </form>
        </div>
    );
};

// Simple inline styles for vertical alignment
const styles = {
    container: {
        maxWidth: "400px",
        margin: "0 auto",
        padding: "20px",
        borderRadius: "8px",
        backgroundColor: "#f9f9f9",
        boxShadow: "0px 0px 10px rgba(0, 0, 0, 0.1)"
    },
    title: {
        textAlign: "center",
        marginBottom: "20px",
        color: "#333"
    },
    form: {
        display: "flex",
        flexDirection: "column"
    },
    label: {
        fontWeight: "bold",
        marginBottom: "5px"
    },
    input: {
        padding: "10px",
        marginBottom: "15px",
        borderRadius: "5px",
        border: "1px solid #ccc"
    },
    fileInput: {
        marginBottom: "15px"
    },
    button: {
        padding: "10px",
        borderRadius: "5px",
        backgroundColor: "#007BFF",
        color: "white",
        border: "none",
        cursor: "pointer"
    }
};

export default AddLandForm;
