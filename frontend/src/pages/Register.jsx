import { useState, useContext } from "react"
import { useNavigate, Link } from "react-router-dom"

import useForm from "../hooks/useForm"
import { apiRequest } from "../services/api"

import { AlertContext } from "../context/AlertContext"

import "../styles/forms.css"

function Register() {

  const navigate = useNavigate()

  const { showError, showSuccess } = useContext(AlertContext)

  const { values, handleChange } = useForm({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  })

  const [loading, setLoading] = useState(false)

  const validateForm = () => {

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!values.name.trim()) {
      return "Name is required"
    }

    if (!emailPattern.test(values.email)) {
      return "Please enter a valid email address"
    }

    if (values.password.length < 6) {
      return "Password must be at least 6 characters long"
    }

    if (values.password !== values.confirmPassword) {
      return "Passwords do not match"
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

    const payload = {
      name: values.name,
      email: values.email,
      password: values.password
    }

    const res = await apiRequest("/register", "POST", payload)

    setLoading(false)

    if (res.error) {
      showError(res.error)
      return
    }

    showSuccess("User registered successfully")

    navigate("/login")
  }

  return (
    <>
      <div className="page-background public-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">

        <div className="form-container">

          <h2 className="form-title">Register</h2>

          <form className="form-box" onSubmit={handleSubmit}>

            <label className="form-label">Name</label>
            <input
              className="form-input"
              name="name"
              placeholder="Name"
              value={values.name}
              onChange={handleChange}
              required
            />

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

            <label className="form-label">Confirm Password</label>
            <input
              className="form-input"
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={values.confirmPassword}
              onChange={handleChange}
              required
            />

            <button
              className="form-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Registering..." : "Register"}
            </button>

          </form>

          <p className="form-footer-text">
            Already have an account?{" "}
            <Link to="/login" className="form-link">
              Login
            </Link>
          </p>

        </div>

      </div>
    </>
  )
}

export default Register