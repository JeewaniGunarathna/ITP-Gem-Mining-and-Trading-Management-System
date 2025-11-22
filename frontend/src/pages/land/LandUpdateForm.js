import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const UpdateLandForm = () => {
    const navigate = useNavigate();
    const { id } = useParams(); 
    const [formData, setFormData] = useState({
        landName: "",
        latitude: "",
        longitude: "",
        areaSize: "",
        soilType: "",
        gemTypes: "",
        status: "",
        image: null,
        imageUrl: "" // Store current image URL
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchLandDetails = async () => {
            try {
                const response = await fetch(`http://localhost:5001/land/getLand/${id}`);
                const data = await response.json();
                if (response.ok) {
                    setFormData({
                        landName: data.landName,
                        latitude: data.latitude,
                        longitude: data.longitude,
                        areaSize: data.areaSize,
                        soilType: data.soilType,
                        gemTypes: data.gemTypes.join(","),
                        status: data.status,
                        image: null,
                        imageUrl: data.imageUrl // Assuming this is the image path from backend
                    });
                } else {
                    setError("Failed to fetch land details.");
                }
            } catch (err) {
                setError("Error fetching data.");
            } finally {
                setLoading(false);
            }
        };
        fetchLandDetails();
    }, [id]);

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
                data.append(key, formData[key].split(","));
            } else if (key !== "imageUrl") { // Exclude imageUrl from submission
                data.append(key, formData[key]);
            }
        });

        const response = await fetch(`http://localhost:5001/land/updateLand/${id}`, {
            method: "PUT",
            body: data
        });

        const result = await response.json();
        if (response.ok) {
            alert("Land updated successfully!");
            navigate("/dashboard/landDashboard"); 
        } else {
            alert(result.error || "Something went wrong. Please try again.");
        }
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Update Land</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
                <label style={styles.label}>Land Name:</label>
                <input type="text" name="landName" value={formData.landName} onChange={handleChange} required style={styles.input} />

                <label style={styles.label}>Latitude:</label>
                <input type="number" name="latitude" value={formData.latitude} onChange={handleChange} required step="any" style={styles.input} />

                <label style={styles.label}>Longitude:</label>
                <input type="number" name="longitude" value={formData.longitude} onChange={handleChange} required step="any" style={styles.input} />

                <label style={styles.label}>Area Size:</label>
                <input type="number" name="areaSize" value={formData.areaSize} onChange={handleChange} required style={styles.input} />

                <label style={styles.label}>Soil Type:</label>
                <input type="text" name="soilType" value={formData.soilType} onChange={handleChange} required style={styles.input} />

                <label style={styles.label}>Gem Types (comma separated):</label>
                <input type="text" name="gemTypes" value={formData.gemTypes} onChange={handleChange} required style={styles.input} />

                <label style={styles.label}>Status:</label>
                <input type="text" name="status" value={formData.status} onChange={handleChange} required style={styles.input} />

                {formData.imageUrl && (
                    <div style={styles.imageContainer}>
                        <p>Current Image:</p>
                        <img src={`http://localhost:5001/${formData.imageUrl}`} alt="Land" style={styles.image} />
                    </div>
                )}

                <label style={styles.label}>Upload New Image (optional):</label>
                <input type="file" accept="image/*" onChange={handleFileChange} style={styles.fileInput} />

                <button type="submit" style={styles.button}>Update Land</button>
            </form>
        </div>
    );
};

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
    },
    imageContainer: {
        textAlign: "center",
        marginBottom: "15px"
    },
    image: {
        width: "100px", // Small size image
        height: "100px",
        objectFit: "cover",
        borderRadius: "5px",
        border: "1px solid #ccc"
    }
};

export default UpdateLandForm;
