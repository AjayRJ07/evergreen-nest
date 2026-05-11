import { useState, useContext } from "react"
import { useNavigate, Link } from "react-router-dom"

import { AuthContext } from "../context/AuthContext"
import { AlertContext } from "../context/AlertContext"

import useForm from "../hooks/useForm"
import { apiRequest } from "../services/api"

import "../styles/forms.css"

function Login() {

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

    const res = await apiRequest("/login", "POST", values)

    setLoading(false)

    if (res.error) {
      showError(res.error)
      return
    }

    login(res.token, res.role)

    showSuccess("Login successful")

    navigate("/customer/dashboard")

  }

  return (

    <>
      <div className="page-background public-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">

        <div className="form-container">

          <h2 className="form-title">Login</h2>

          <form className="form-box" onSubmit={handleSubmit}>

            <label className="form-label">Email</label>

            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="Email"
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

          <p className="form-footer-text">
            Don't have an account?{" "}
            <Link to="/register" className="form-link">
              Register
            </Link>
          </p>

        </div>

      </div>
    </>

  )
}

export default Login