"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import "../../styles/land/landdashboard.css"

const LandList = () => {
  const [lands, setLands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")

  const [selectedSize, setSelectedSize] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("")
  const [selectedGemType, setSelectedGemType] = useState("")

  const navigate = useNavigate()

  useEffect(() => {
    axios
      .get("http://localhost:5001/land/getLand")
      .then((response) => {
        setLands(response.data)
        setLoading(false)
      })
      .catch((err) => {
        console.error("Error fetching lands:", err)
        setError("Failed to load land data.")
        setLoading(false)
      })
  }, [])

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this land?")) {
      axios
        .delete(`http://localhost:5001/land/deleteLand/${id}`)
        .then((response) => {
          alert(response.data.message)
          setLands(lands.filter((land) => land._id !== id))
        })
        .catch((err) => {
          console.error("Error deleting land:", err)
          alert("Failed to delete land")
        })
    }
  }

  const handleEdit = (id) => {
    navigate(`/landupdate/${id}`)
  }

  const handleNavigate = (id) => {
    navigate(`/landdetails/${id}`)
  }

  const handleAddLand = () => {
    navigate("/landform")
  }

  // Filter function should be above the PDF logic
  const filteredLands = lands.filter((land) => {
    const matchesSearch = land.landName.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesSize =
      selectedSize === "" ||
      (selectedSize === "small" && land.areaSize < 50) ||
      (selectedSize === "medium" && land.areaSize >= 50 && land.areaSize <= 200) ||
      (selectedSize === "large" && land.areaSize > 200)

    const matchesStatus = selectedStatus === "" || land.status === selectedStatus

    const matchesGemType =
      selectedGemType === "" ||
      (Array.isArray(land.gemTypes) ? land.gemTypes.includes(selectedGemType) : land.gemTypes === selectedGemType)

    return matchesSearch && matchesSize && matchesStatus && matchesGemType
  })



  const downloadPDF = () => {
    const doc = new jsPDF()

    // Add header with logo or title
    doc.setFontSize(20)
    doc.setTextColor(37, 28, 80) // #251c50
    doc.text("CrystalCore Land Management", 14, 15)

    // Add subtitle
    doc.setFontSize(12)
    doc.setTextColor(100, 100, 100)
    doc.text("Land List Report", 14, 22)

    // Add date
    const today = new Date()
    doc.setFontSize(10)
    doc.text(`Generated on: ${today.toLocaleDateString()}`, 14, 28)

    const tableColumn = ["Land Name", "Latitude", "Longitude", "Area Size", "Soil Type", "Gem Types", "Status"]
    const tableRows = []

    // Loop through filtered lands and add them to the table rows
    filteredLands.forEach((land) => {
      const landData = [
        land.landName,
        land.latitude,
        land.longitude,
        land.areaSize,
        land.soilType,
        Array.isArray(land.gemTypes) ? land.gemTypes.join(", ") : land.gemTypes,
        land.status,
      ]
      tableRows.push(landData)
    })

    // Using autoTable method to add the table to the PDF
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 35,
      styles: {
        fontSize: 10,
        cellPadding: 3,
        lineColor: [37, 28, 80],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [37, 28, 80],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [245, 245, 249],
      },
    })

    // Add footer
    const pageCount = doc.internal.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(100, 100, 100)
      doc.text(`Page ${i} of ${pageCount} - CrystalCore Land Management System`, 14, doc.internal.pageSize.height - 10)
    }

    // Save the PDF
    doc.save("land_list_report.pdf")
  }

  const resetFilters = () => {
    setSearchTerm("")
    setSelectedSize("")
    setSelectedStatus("")
    setSelectedGemType("")
  }

  if (loading)
    return (
      <div className="container">
        <div className="loading">
          <p>Loading land data...</p>
        </div>
      </div>
    )

  if (error)
    return (
      <div className="container">
        <div className="error">
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    )

  return (
    <div className="container">
      <h2>Land Management</h2>
      <p className="subtitle">Manage your land properties</p>

      {/* Summary Box */}

      {/* Filters Section (Above the Table) */}
      <div className="filter-section">
        <div className="search-area">
          <input
            type="text"
            placeholder="Search by Land Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="button-area">
          <button className="btn btn-primary btn-icon" onClick={handleAddLand}>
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
            >
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Add Land
          </button>
          <button className="btn btn-secondary btn-icon" onClick={downloadPDF}>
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
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Download Report
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-section">
        <div className="search-area">
          <select value={selectedSize} onChange={(e) => setSelectedSize(e.target.value)} className="filter-select">
            <option value="">All Land Sizes</option>
            <option value="small">Small (&lt; 50 acres)</option>
            <option value="medium">Medium (50-200 acres)</option>
            <option value="large">Large (&gt; 200 acres)</option>
          </select>

          <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="filter-select">
            <option value="">All Status</option>
            <option value="Available">Available</option>
            <option value="Not Available">Not Available</option>
            <option value="Under Investigation">Under Investigation</option>
          </select>

          <select
            value={selectedGemType}
            onChange={(e) => setSelectedGemType(e.target.value)}
            className="filter-select"
          >
            <option value="">All Gem Types</option>
            <option value="Ruby">Ruby</option>
            <option value="Sapphire">Sapphire</option>
            <option value="Diamond">Diamond</option>
            <option value="Quartz">Quartz</option>
            <option value="Emerald">Emerald</option>
            <option value="Topaz">Topaz</option>
            <option value="Amethyst">Amethyst</option>
          </select>
        </div>
        <div className="button-area">
          <button className="btn btn-danger btn-icon" onClick={resetFilters}>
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
            >
              <path d="M3 6h18"></path>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            Reset Filters
          </button>
        </div>
      </div>

      {/* Land List Table */}
      <table className="styled-table">
        <thead>
          <tr>
            <th>Land Name</th>
            <th>Latitude</th>
            <th>Longitude</th>
            <th>Area Size</th>
            <th>Soil Type</th>
            <th>Gem Types</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredLands.length > 0 ? (
            filteredLands.map((land) => (
              <tr key={land._id}>
                <td>{land.landName}</td>
                <td>{land.latitude}</td>
                <td>{land.longitude}</td>
                <td>{land.areaSize} acres</td>
                <td>{land.soilType}</td>
                <td>{Array.isArray(land.gemTypes) ? land.gemTypes.join(", ") : land.gemTypes}</td>
                <td>
                  <span
                    className={`status-badge status-${
                      land.status === "Available"
                        ? "available"
                        : land.status === "Under Investigation"
                          ? "under-investigation"
                          : "not-available"
                    }`}
                  >
                    {land.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="action-btn edit-btn" onClick={() => handleEdit(land._id)} title="Edit">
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
                      >
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                      </svg>
                    </button>

                    <button className="action-btn delete-btn" onClick={() => handleDelete(land._id)} title="Delete">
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
                      >
                        <path d="M3 6h18"></path>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>

                    <button className="action-btn view-btn" onClick={() => handleNavigate(land._id)} title="View">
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
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" className="no-data">
                No Lands Found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Summary information */}
      <div className="table-summary">
        <p>
          Showing {filteredLands.length} of {lands.length} lands
        </p>
      </div>
    </div>
  )
}

export default LandList
