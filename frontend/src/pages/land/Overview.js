"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import "../../styles/land/overview.css"
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts"

const LandOverview = () => {
  const [lands, setLands] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    axios
      .get("http://localhost:5001/land/getLand")
      .then((response) => {
        setLands(response.data)
        setLoading(false)
      })
      .catch((error) => {
        console.error("Error fetching lands:", error)
        setLoading(false)
      })
  }, [])

  // **Data Processing for Charts**
  // 1. Count lands by soil type
  const soilTypeData = lands.reduce((acc, land) => {
    const existing = acc.find((item) => item.name === land.soilType)
    if (existing) {
      existing.value += 1
    } else {
      acc.push({ name: land.soilType || "Unknown", value: 1 })
    }
    return acc
  }, [])

  // 2. Count lands by status (Active, Available, etc.)
  const statusData = lands.reduce((acc, land) => {
    const existing = acc.find((item) => item.name === land.status)
    if (existing) {
      existing.value += 1
    } else {
      acc.push({ name: land.status || "Unknown", value: 1 })
    }
    return acc
  }, [])

  // 3. Average Area Size by Soil Type
  const areaSizeData = lands
    .reduce((acc, land) => {
      const existing = acc.find((item) => item.name === land.soilType)
      if (existing) {
        existing.totalArea += land.areaSize
        existing.count += 1
      } else {
        acc.push({
          name: land.soilType || "Unknown",
          totalArea: land.areaSize || 0,
          count: 1,
        })
      }
      return acc
    }, [])
    .map((item) => ({
      name: item.name,
      averageArea: item.totalArea / item.count,
    }))

  // Calculate summary data
  const totalLands = lands.length
  const totalArea = lands.reduce((sum, land) => sum + (land.areaSize || 0), 0)
  const uniqueSoilTypes = [...new Set(lands.map((land) => land.soilType))].length
  const activeLands = lands.filter((land) => land.status === "Active").length

  // **Colors for Charts**
  const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">{`${label} : ${payload[0].value}`}</p>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="chart-container">
        <p>Loading data...</p>
      </div>
    )
  }

  if (lands.length === 0) {
    return (
      <div className="chart-container">
        <p className="no-data">No land data available</p>
      </div>
    )
  }

  return (
    <div className="chart-container">
      <h2>Land Overview Dashboard</h2>

      {/* Summary Cards */}
      <div className="data-summary">
        <div className="summary-card">
          <h4>Total Lands</h4>
          <p>{totalLands}</p>
        </div>
        <div className="summary-card">
          <h4>Total Area</h4>
          <p>{totalArea.toFixed(2)} acres</p>
        </div>
        <div className="summary-card">
          <h4>Soil Types</h4>
          <p>{uniqueSoilTypes}</p>
        </div>
        <div className="summary-card">
          <h4>Active Lands</h4>
          <p>{activeLands}</p>
        </div>
      </div>

      <div className="charts-grid">
        {/* Pie Chart - Soil Type Distribution */}
        <div className="chart-box">
          <h3>Soil Type Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={soilTypeData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                label
              >
                {soilTypeData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart - Land Status */}
        <div className="chart-box">
          <h3>Land Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="value" fill="#6366f1">
                {statusData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Line Chart - Average Land Area Size by Soil Type */}
      <div className="chart-box">
        <h3>Average Land Area Size by Soil Type</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={areaSizeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="averageArea" stroke="#6366f1" strokeWidth={2} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default LandOverview
