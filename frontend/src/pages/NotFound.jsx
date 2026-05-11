import { useNavigate } from "react-router-dom"
import "../styles/notfound.css"

function NotFound() {

  const navigate = useNavigate()

  return (

    <>
      <div className="page-background public-bg"></div>

      <div className="notfound-wrapper">

        <div className="notfound-glass">

          <h1 className="notfound-code">
            404
          </h1>

          <h2 className="notfound-title">
            Page Not Found
          </h2>

          <p className="notfound-text">
            The page you are looking for doesn't exist or may have been moved.
          </p>

          <button
            className="notfound-btn"
            onClick={() => navigate("/")}
          >
            Go to Homepage
          </button>

        </div>

      </div>
    </>

  )
}

export default NotFound