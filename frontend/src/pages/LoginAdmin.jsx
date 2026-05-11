import { useState, useContext } from "react"
import { useNavigate } from "react-router-dom"

import { AuthContext } from "../context/AuthContext"
import { AlertContext } from "../context/AlertContext"

import useForm from "../hooks/useForm"
import { apiRequest } from "../services/api"

import "../styles/forms.css"

function LoginAdmin() {

  const navigate = useNavigate()

  const { login } = useContext(AuthContext)
  const { showError, showSuccess } = useContext(AlertContext)

  const { values, handleChange } = useForm({
    email: "",
    password: ""
  })

  const [loading, setLoading] = useState(false)

  const validateForm = () => {

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(values.email)) {
      return "Please enter a valid email address"
    }

    if (values.password.length < 6) {
      return "Password must be at least 6 characters"
    }

    return null
  }

  const handleSubmit = async (e) => {

    e.preventDefault()

    const validationError = validateForm()

    if (validationError) {
      showError(validationError)
      return
    }

    setLoading(true)

    const res = await apiRequest("/admin-login", "POST", values)

    setLoading(false)

    if (res.error) {
      showError(res.error)
      return
    }

    login(res.token, res.role)

    showSuccess("Admin login successful")

    navigate("/admin/dashboard")
  }

  return (
    <>
      <div className="page-background public-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">

        <div className="form-container">

          <h2 className="form-title">Admin Login</h2>
          <p className="admin-subtitle">Administrator Access</p>

          <form className="form-box" onSubmit={handleSubmit}>

            <label className="form-label">Admin Email</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="Admin Email"
              value={values.email}
              onChange={handleChange}
              required
            />

            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              placeholder="Password"
              value={values.password}
              onChange={handleChange}
              required
            />

            <button
              className="form-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

        </div>

      </div>
    </>
  )
}

export default LoginAdmin