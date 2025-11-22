import React, { useState, useEffect } from "react";
import axios from "axios";
import "../styles/miningproject.css";

const CreateMiningProject = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    budget: "",
    assignedLand: null,
  });

  const [lands, setLands] = useState([]);
  const [selectedLand, setSelectedLand] = useState(null);
  const [machines, setMachines] = useState([]);
  const [selectedMachines, setSelectedMachines] = useState([]);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLands = async () => {
      try {
        const res = await axios.get("http://localhost:5001/projects/lands");
        setLands(res.data);
      } catch (err) {
        console.error("Failed to fetch lands", err);
      }
    };

    const fetchMachines = async () => {
      try {
        const res = await axios.get("http://localhost:5001/projects/machines");
        setMachines(res.data);
      } catch (err) {
        console.error("Failed to fetch machines", err);
      }
    };

    fetchLands();
    fetchMachines();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const assignLand = (land) => {
    setSelectedLand(land);
    setFormData((prev) => ({ ...prev, assignedLand: land._id }));
  };

  const resetSelection = () => {
    setSelectedLand(null);
    setFormData((prev) => ({ ...prev, assignedLand: null }));
  };

  const toggleMachineSelection = (machine) => {
    const exists = selectedMachines.find((m) => m._id === machine._id);
    if (exists) {
      setSelectedMachines(selectedMachines.filter((m) => m._id !== machine._id));
    } else {
      setSelectedMachines([...selectedMachines, machine]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.assignedLand) {
      setError("Please select a land for the mining project.");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5001/projects", {
        ...formData,
        assignedMachines: selectedMachines.map(m => m._id),
      });
      setSuccess(res.data.message);
      setFormData({ name: "", description: "", budget: "", assignedLand: null });
      setSelectedLand(null);
      setSelectedMachines([]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project.");
    }
  };

  return (
    <div className="create-project-container">
      <h2>Create Mining Project</h2>

      {success && <p className="success-msg">{success}</p>}
      {error && <p className="error-msg">{error}</p>}

      <form onSubmit={handleSubmit} className="project-form">
        <input
          className="project-input"
          type="text"
          name="name"
          placeholder="Project Name"
          value={formData.name}
          onChange={handleInputChange}
          required
        />
        <textarea
          className="project-textarea"
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleInputChange}
        />
        <input
          className="project-input"
          type="number"
          name="budget"
          placeholder="Budget"
          value={formData.budget}
          onChange={handleInputChange}
          required
        />

        <div className="land-selection">
          <h4>Select a Land</h4>
          {selectedLand ? (
            <div className="selected-land">
              <p><strong>Selected Land:</strong></p>
              <ul>
                <li><strong>Name:</strong> {selectedLand.landName}</li>
                <li><strong>Location:</strong> {selectedLand.areaSize}</li>
                <li><strong>Gem Type:</strong> {selectedLand.gemTypes}</li>
                <li><strong>Status:</strong> {selectedLand.status}</li>
              </ul>
              <button type="button" className="btn-secondary" onClick={resetSelection}>Reset Selection</button>
            </div>
          ) : (
            <table className="land-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Gem Type</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {lands.map((land) => (
                  <tr key={land._id}>
                    <td>{land.landName}</td>
                    <td>{land.areaSize}</td>
                    <td>{land.gemTypes}</td>
                    <td>{land.status}</td>
                    <td>
                      <button type="button" className="btn-primary" onClick={() => assignLand(land)}>
                        Assign
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="machine-selection">
          <h4>Select Machines/Tools</h4>
          <table className="machine-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {machines.map((machine) => (
                <tr key={machine._id}>
                  <td>{machine.machineName}</td>
                  <td>{machine.machineCategory}</td>
                  <td>{machine.quantityAvailable}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => toggleMachineSelection(machine)}
                      className={selectedMachines.some(m => m._id === machine._id) ? "btn-secondary" : "btn-primary"}
                    >
                      {selectedMachines.some(m => m._id === machine._id) ? "Deselect" : "Select"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {selectedMachines.length > 0 && (
            <div className="selected-machines">
              <h5>Selected Machines:</h5>
              <ul>
                {selectedMachines.map(machine => (
                  <li key={machine._id}>{machine.machineName}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <button type="submit" className="btn-submit">Create Project</button>
      </form>
    </div>
  );
};

export default CreateMiningProject;
