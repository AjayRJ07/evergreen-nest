import { NavLink, useNavigate } from "react-router-dom"
import { useContext, useEffect, useState } from "react"

import { AuthContext } from "../context/AuthContext"
import { AlertContext } from "../context/AlertContext"

import { API_URL } from "../services/api"

import "../styles/header.css"

function HeaderCustomer() {

  const { logout } = useContext(AuthContext)
  const { showSuccess } = useContext(AlertContext)

  const navigate = useNavigate()

  const [name, setName] = useState("Customer")

  /* =====================================================
     FETCH USER PROFILE
     ===================================================== */

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const token = localStorage.getItem("token")

        const response = await fetch(`${API_URL}/profile`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) return

        const data = await response.json()

        setName(data.name)

      } catch (error) {
        console.error("Profile fetch failed:", error)
      }

    }

    fetchProfile()

  }, [])


  /* =====================================================
     LOGOUT
     ===================================================== */

  const handleLogout = () => {

    if (!window.confirm(`Confirm Logout`)) {
      return
    }
    logout()
    showSuccess("Logged out successfully")
    navigate("/")
  }


  return (
    <header className="header-customer">

      <div className="header-brand">

        <img
          src="/evergreen-icon.png"
          alt="Evergreen Nest Logo"
          className="header-logo-img"
        />

        <span className="header-logo-text">
          Evergreen Nest | {name}
        </span>

      </div>

      <nav className="header-customer-nav">

        <NavLink to="/customer/dashboard" className="header-link">
          Dashboard
        </NavLink>

        <NavLink to="/customer/shop" className="header-link">
          Shop
        </NavLink>

        <NavLink to="/customer/cart" className="header-link">
          Cart
        </NavLink>

        <NavLink to="/customer/orders" className="header-link">
          Order History
        </NavLink>

        <NavLink to="/customer/analyze" className="header-link">
          Analyze Plants
        </NavLink>

        <NavLink to="/customer/profile" className="header-link">
          Profile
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

export default HeaderCustomer