"use client"

import { useState, useEffect } from "react"
import { useNavigate, Outlet, useLocation } from "react-router-dom"
import "../../styles/land/landsidebar.css"
// If you're using react-icons (recommended for MERN stack)
import {
  FaChartBar,
  FaFileAlt,
  FaTools,
  FaSignOutAlt,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa"

const Dashboard = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  const toggleSidebar = () => {
    setCollapsed(!collapsed)
  }

  // Add tooltips for collapsed sidebar
  useEffect(() => {
    if (!collapsed) return

    const navItems = document.querySelectorAll("nav ul li")

    // Add tooltip functionality
    const addTooltips = () => {
      navItems.forEach((item) => {
        const textElement = item.querySelector(".nav-text")
        if (!textElement) return

        const text = textElement.textContent

        // Add mouseenter event
        const handleMouseEnter = () => {
          const tooltip = document.createElement("div")
          tooltip.className = "sidebar-tooltip"
          tooltip.textContent = text

          // Position tooltip
          const rect = item.getBoundingClientRect()
          tooltip.style.top = `${rect.top + rect.height / 2 - 10}px`
          tooltip.style.left = `${rect.right + 10}px`

          document.body.appendChild(tooltip)
          item.dataset.hasTooltip = "true"
        }

        // Add mouseleave event
        const handleMouseLeave = () => {
          const tooltip = document.querySelector(".sidebar-tooltip")
          if (tooltip) {
            document.body.removeChild(tooltip)
          }
          delete item.dataset.hasTooltip
        }

        item.addEventListener("mouseenter", handleMouseEnter)
        item.addEventListener("mouseleave", handleMouseLeave)

        // Store event handlers for cleanup
        item._tooltipEnter = handleMouseEnter
        item._tooltipLeave = handleMouseLeave
      })
    }

    addTooltips()

    // Cleanup function
    return () => {
      navItems.forEach((item) => {
        if (item._tooltipEnter) {
          item.removeEventListener("mouseenter", item._tooltipEnter)
        }
        if (item._tooltipLeave) {
          item.removeEventListener("mouseleave", item._tooltipLeave)
        }

        // Remove any existing tooltips
        if (item.dataset.hasTooltip) {
          const tooltip = document.querySelector(".sidebar-tooltip")
          if (tooltip) {
            document.body.removeChild(tooltip)
          }
        }
      })
    }
  }, [collapsed])

  return (
    <div className="dashboard-container">
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="logo-container">
          <div className="logo">CrystalCore</div>
          <button className="toggle-btn" onClick={toggleSidebar}>
            {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
          </button>
        </div>

        <div className="profile">
          <img src="/profile.jpg" alt="Profile" className="profile-img" />
          <h2>John Doe</h2>
          <p>Land & Mining Project Manager</p>
        </div>

        <nav>
          <ul>
            <li onClick={() => navigate("/dashboard/overview")} className="clickable">
              <span className="nav-icon">
                <FaChartBar />
              </span>
              <span className="nav-text">Overview</span>
            </li>

            <li onClick={() => navigate("/dashboard/landDashboard")} className="clickable">
              <span className="nav-icon">
                <FaFileAlt />
              </span>
              <span className="nav-text">Land Management</span>
            </li>

            <li onClick={() => navigate("/dashboard/miningprojectform")} className="clickable">
              <span className="nav-icon">
                <FaTools />
              </span>
              <span className="nav-text">Mining Projects</span>
            </li>

            <li onClick={() => navigate("/logout")} className="clickable">
              <span className="nav-icon">
                <FaSignOutAlt />
              </span>
              <span className="nav-text">Sign Out</span>
            </li>
          </ul>
        </nav>
      </aside>

      <div className="content">
        <Outlet />
      </div>
    </div>
  )
}

export default Dashboard
