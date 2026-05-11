import { useEffect, useState, useContext } from "react"
import { apiRequest } from "../../services/api"
import { AlertContext } from "../../context/AlertContext"
import "../../styles/customer-profile.css"

function CustomerProfile() {

  const { showError, showSuccess } = useContext(AlertContext)

  const [profile, setProfile] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const [oldPass, setOldPass] = useState("")
  const [newPass, setNewPass] = useState("")
  const [confirmPass, setConfirmPass] = useState("")

  const loadProfile = async () => {

    const res = await apiRequest("/profile")

    if (!res.error) {
      setProfile(res)
    } else {
      showError(res.error)
    }

  }

  useEffect(() => {
    loadProfile()
  }, [])


  const changePassword = async () => {

    if (newPass !== confirmPass) {
      showError("Passwords do not match")
      return
    }

    const res = await apiRequest(
      "/change-password",
      "PUT",
      {
        old_password: oldPass,
        new_password: newPass
      }
    )

    if (!res.error) {
      showSuccess("Password updated successfully")
      setShowModal(false)
      setOldPass("")
      setNewPass("")
      setConfirmPass("")
    } else {
      showError(res.error)
    }

  }

  if (!profile) return null

  return (

    <>

      <div className="page-background customer-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">

        <div className="profile-glass-card">

          <img
            src="/profile-avatar.png"
            alt="profile"
            className="profile-avatar"
          />

          <div className="profile-name">
            {profile.name}
          </div>

          <div className="profile-email">
            {profile.email}
          </div>

          <button
            className="profile-password-btn"
            onClick={() => setShowModal(true)}
          >
            Change Password
          </button>

        </div>

      </div>


      {showModal && (

        <div className="profile-modal-overlay">

          <div className="profile-modal">

            <h3>Change Password</h3>

            <input
              type="password"
              placeholder="Old Password"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
            />

            <input
              type="password"
              placeholder="New Password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
            />

            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
            />

            <div className="profile-modal-actions">

              <button
                className="profile-cancel-btn"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button
                className="profile-update-btn"
                onClick={changePassword}
              >
                Update Password
              </button>

            </div>

          </div>

        </div>

      )}

    </>

  )

}

export default CustomerProfile