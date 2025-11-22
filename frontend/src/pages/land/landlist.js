import React, { useState, useEffect } from "react";
import axios from "axios";

const LandList = () => {
  const [lands, setLands] = useState([]);

  useEffect(() => {
    const fetchLands = async () => {
      try {
        const response = await axios.get("http://localhost:5001/land/getLand");
        setLands(response.data);
      } catch (error) {
        console.error("Error fetching lands:", error);
      }
    };
    
    fetchLands();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white shadow-lg rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Available Lands</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {lands.length === 0 ? (
          <p>No lands available.</p>
        ) : (
          lands.map((land) => (
            <div key={land._id || land.id} className="border p-4 rounded-lg shadow-md">
              <h4 className="font-bold text-lg">{land.landName || "No Name"}</h4>
              <p className="text-sm text-gray-600">Land Size : {land.areaSize || "No description available"}</p>
              <p className="text-sm font-semibold">Soil Type: {land.soilType || "Unknown"}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LandList;
