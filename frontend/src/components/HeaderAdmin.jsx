import { NavLink, useNavigate } from "react-router-dom"
import { useContext } from "react"

import { AuthContext } from "../context/AuthContext"
import { AlertContext } from "../context/AlertContext"

import "../styles/header.css"

function HeaderAdmin() {

  const { logout } = useContext(AuthContext)
  const { showSuccess } = useContext(AlertContext)

  const navigate = useNavigate()

  const handleLogout = () => {

    if(!window.confirm(`Confirm Logout`)){
      return
    }
    logout()
    showSuccess("Logged out successfully")
    navigate("/")
  }

  return (
    <header className="header-admin">

      <div className="header-brand">

        <img
          src="/evergreen-icon.png"
          alt="Evergreen Nest Logo"
          className="header-logo-img"
        />

        <span className="header-logo-text">
          Evergreen Nest | Admin
        </span>

      </div>

      <nav className="header-admin-nav">

        <NavLink to="/admin/dashboard" className="header-link">
          Dashboard
        </NavLink>

        <NavLink to="/admin/users" className="header-link">
          View Users
        </NavLink>

        <NavLink to="/admin/manage-plants" className="header-link">
          Manage Plants
        </NavLink>

        <NavLink to="/admin/manage-orders" className="header-link">
          Manage Orders
        </NavLink>

        <NavLink to="/admin/plant-analysis" className="header-link">
          Plant Analysis
        </NavLink>

        <NavLink to="/admin/logs" className="header-link">
          Event Log
        </NavLink>

        <NavLink to="/admin/report" className="header-link">
          Generate Report
        </NavLink>

        <button
          className="header-logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>

      </nav>

    </header>
  )
}

export default HeaderAdmin