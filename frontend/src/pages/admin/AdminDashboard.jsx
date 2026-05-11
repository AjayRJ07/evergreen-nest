import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiRequest } from "../../services/api"
import "../../styles/dashboard.css"

function AdminDashboard() {

  const navigate = useNavigate()

  const [stats, setStats] = useState({
    users: 0,
    plants: 0,
    orders_today: 0,
    pending_orders: 0,
    events_today: 0
  })

  useEffect(() => {

    const loadDashboard = async () => {

      const res = await apiRequest("/admin/dashboard")

      if (!res.error) {
        setStats(res)
      }

    }

    loadDashboard()

  }, [])

  return (

    <>

      <div className="page-background admin-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">

        <div className="admin-dashboard-container">

          <h2 className="admin-dashboard-title">
            Admin Dashboard
          </h2>

          <div className="admin-dashboard-layout">

            {/* LEFT SIDE */}

            <div className="admin-dashboard-left">

              <div
                className="dashboard-row dashboard-single-card"
                onClick={() => navigate("/admin/users")}
              >
                <div className="dashboard-card-title">Total Users</div>
                <div className="dashboard-card-value">{stats.users}</div>
              </div>


              <div
                className="dashboard-row dashboard-single-card"
                onClick={() => navigate("/admin/manage-plants")}
              >
                <div className="dashboard-card-title">Total Plants</div>
                <div className="dashboard-card-value">{stats.plants}</div>
              </div>


              {/* ORDERS ROW */}

              <div className="dashboard-row dashboard-dual-card">

                <div
                  className="dashboard-card"
                  onClick={() => navigate("/admin/manage-orders")}
                >
                  <div className="dashboard-card-title">Orders Today</div>
                  <div className="dashboard-card-value">{stats.orders_today}</div>
                </div>

                <div
                  className="dashboard-card"
                  onClick={() => navigate("/admin/manage-orders")}
                >
                  <div className="dashboard-card-title">Pending Orders</div>
                  <div className="dashboard-card-value">{stats.pending_orders}</div>
                </div>

              </div>


              {/* EVENTS */}

              <div
                className="dashboard-row dashboard-single-card"
                onClick={() => navigate("/admin/logs")}
              >
                <div className="dashboard-card-title">System Events Today</div>
                <div className="dashboard-card-value">{stats.events_today}</div>
              </div>

            </div>


            {/* RIGHT SIDE */}

            <div className="admin-dashboard-right">

              <div className="dashboard-info-panel">

                <h3 className="dashboard-info-title">
                  System Overview
                </h3>

                <p className="dashboard-info-text">
                  Evergreen Nest Admin Panel allows you to manage plant inventory,
                  track user activity, monitor orders, and analyze system reports.
                </p>

                <p className="dashboard-info-text">
                  Use the dashboard cards to quickly navigate to user management,
                  plant management, reports, and event logs.
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>

    </>

  )
}

export default AdminDashboard