import { useState } from "react"
import "../styles/footer.css"

function Footer() {

  const [showPrivacy, setShowPrivacy] = useState(false)

  return (
    <>
      <footer className="footer-global">

        <div className="footer-inner">


          {/* LEFT */}
          <div className="footer-left">
            <p className="footer-title">Evergreen Nest</p>
            <p className="footer-tagline">Your Smart Online Plant Companion</p>
          </div>

          {/* RIGHT */}
          <div className="footer-right">

            <div className="footer-contact">
              <p>Contact: support@evergreennest.com</p>
              <p>Phone: +91 98765 43210</p>
              <p>Karad, Maharashtra</p>
            </div>

            <div className="footer-socials">
              <span
                onClick={() => window.open("https://www.instagram.com", "_blank")}
                style={{ cursor: "pointer" }}
              >
                Instagram
              </span>
              <span
                onClick={() => window.open("https://www.facebook.com", "_blank")}
                style={{ cursor: "pointer" }}
              >
                Facebook
              </span>
              <span
                onClick={() => window.open("https://www.x.com", "_blank")}
                style={{ cursor: "pointer" }}
              >
                Twitter
              </span>

              <button
                className="footer-policy-btn"
                onClick={() => setShowPrivacy(true)}
              >
                Privacy Policy
              </button>
            </div>

          </div>


        </div>

        <div className="footer-bottom">
          © 2026 Evergreen Nest
        </div>

      </footer>


      {showPrivacy && (
        <div className="privacy-overlay">

          <div className="privacy-modal">

            <h2>Privacy Policy</h2>

            <p>
              Evergreen Nest respects your privacy and protects your data.
              Information collected is used only to improve plant services,
              manage orders, and support our platform.
            </p>

            <p>
              We never sell or share personal information with third parties.
              Your data is stored securely and used only for functionality
              within the Evergreen Nest system.
            </p>

            <button
              className="privacy-close"
              onClick={() => setShowPrivacy(false)}
            >
              Close
            </button>

          </div>

        </div>
      )}

    </>
  )
}

export default Footer