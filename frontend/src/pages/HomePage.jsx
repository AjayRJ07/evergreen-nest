import { Link } from "react-router-dom"
import "../styles/forms.css"

function HomePage() {
  return (
    <>
      <div className="page-background public-bg"></div>
      <div className="page-overlay"></div>

      <div className="home-grid">

        {/* LEFT SIDE (GLASS BOX) */}

        <div className="home-left">

          <div className="home-glass">

            <h1 className="home-title">
              Evergreen Nest
            </h1>

            <p className="home-subtitle">
              Your smart online plant companion
            </p>

            <div className="home-buttons">

              <Link to="/register">
                <button className="home-register-btn">
                  Register
                </button>
              </Link>

              <Link to="/login">
                <button className="home-login-btn">
                  Login
                </button>
              </Link>

            </div>

          </div>

        </div>


        {/* RIGHT SIDE (OPEN CONTENT) */}

        <div className="home-right">

          <h2 className="home-info-title">
            Smart Plant Management
          </h2>

          <p className="home-info-text">
            Evergreen Nest is an online platform that helps users explore plants,
            manage orders, and monitor plant health. Customers can browse plant collections,
            place orders, and upload plant leaf images to detect diseases using our AI-based prediction system.
          </p>

        </div>

      </div>
    </>
  )
}

export default HomePage