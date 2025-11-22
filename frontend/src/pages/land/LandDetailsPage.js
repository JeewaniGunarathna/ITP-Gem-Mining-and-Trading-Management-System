import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup, LayersControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "../../styles/land/landdetailspage.css"; 

// Fix default marker icon issue in Leaflet with React
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Custom marker icon
const customIcon = new L.Icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const LandDetails = () => {
  const { id } = useParams();
  const [land, setLand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLandDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:5001/land/getLand/${id}`);
        setLand(response.data);
      } catch (err) {
        setError("Error fetching land details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLandDetails();
  }, [id]);

  if (loading) return <p className="loading">Loading...</p>;
  if (error) return <p className="error-message">{error}</p>;
  if (!land) return <p className="no-land">No land found.</p>;

  const { landName, areaSize, soilType, gemTypes, status, imageUrl } = land;
  const latitude = parseFloat(land.latitude);
  const longitude = parseFloat(land.longitude);

  return (
    <div className="land-details-container">
      <div className="land-card">
        <h2 className="land-title">{landName}</h2>

        {imageUrl && (
          <img
            src={`http://localhost:5001/${imageUrl}`}
            alt={landName}
            className="land-image"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        )}

        <div className="land-info">
          <p><strong>Latitude:</strong> {latitude}</p>
          <p><strong>Longitude:</strong> {longitude}</p>
          <p><strong>Area Size:</strong> {areaSize} sq meters</p>
          <p><strong>Soil Type:</strong> {soilType}</p>
          <p><strong>Gem Types:</strong> {gemTypes}</p>
          <p className="status"><strong>Status:</strong> {status}</p>
        </div>

        <h3 className="map-title">Land Location</h3>
        <div className="map-container">
          <MapContainer 
              center={[latitude, longitude]} 
              zoom={15} 
              style={{ height: "400px", width: "100%", borderRadius: "10px" }}
          >
            <LayersControl position="topright">
              <LayersControl.BaseLayer checked name="OpenStreetMap">
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap contributors"
                />
              </LayersControl.BaseLayer>
              <LayersControl.BaseLayer name="Google Satellite">
                <TileLayer
                  url="https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}&key=YOUR_GOOGLE_API_KEY"
                  attribution="&copy; Google Maps"
                  subdomains={["mt0", "mt1", "mt2", "mt3"]}
                />
              </LayersControl.BaseLayer>
            </LayersControl>

            <Marker position={[latitude, longitude]} icon={customIcon}>
              <Popup>
                {landName} <br />
                Latitude: {latitude} <br />
                Longitude: {longitude}
              </Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default LandDetails;
