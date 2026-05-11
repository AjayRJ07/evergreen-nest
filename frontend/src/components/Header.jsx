import { NavLink } from "react-router-dom"
import "../styles/header.css"

function Header() {

  return (
    <header className="header-public">

      <div className="header-brand">

        <img
          src="/evergreen-icon.png"
          alt="Evergreen Nest Logo"
          className="header-logo-img"
        />

        <span className="header-logo-text">
          Evergreen Nest
        </span>

      </div>

      <nav className="header-nav">

        <NavLink to="/" className="header-link">
          Home
        </NavLink>

        <NavLink to="/register" className="header-link">
          Register
        </NavLink>

        <NavLink to="/login" className="header-link">
          User Login
        </NavLink>

        <NavLink to="/login-admin" className="header-link">
          Admin Login
        </NavLink>

      </nav>

    </header>
  )
}

export default Header