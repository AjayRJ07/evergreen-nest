import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiRequest } from "../../services/api"
import "../../styles/customer-dashboard.css"

function CustomerDashboard() {

  const navigate = useNavigate()

  const [stats, setStats] = useState({
    plants_available: 0,
    cart_items: 0,
    orders_processing: 0,
    orders_completed: 0
  })

  useEffect(() => {

    const loadDashboard = async () => {

      const res = await apiRequest("/customer/dashboard")

      if (!res.error) {
        setStats(res)
      }

    }

    loadDashboard()

  }, [])

  return (
    <>
      {/* BACKGROUND SYSTEM */}

      
      <div className="page-background customer-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">

        <div className="dashboard-grid">

          {/* LEFT SECTION */}

          <div className="dashboard-left">

            <h2 className="dashboard-title">
              Customer Dashboard
            </h2>

            <div className="dashboard-cards">

              <div
                className="dashboard-card"
                onClick={() => navigate("/customer/shop")}
              >
                <div className="dashboard-card-title">
                  Plants Available
                </div>

                <div className="dashboard-card-value">
                  {stats.plants_available}
                </div>
              </div>


              <div
                className="dashboard-card"
                onClick={() => navigate("/customer/cart")}
              >
                <div className="dashboard-card-title">
                  Items In Cart
                </div>

                <div className="dashboard-card-value">
                  {stats.cart_items}
                </div>
              </div>


              <div className="dashboard-dual">

                <div
                  className="dashboard-card"
                  onClick={() => navigate("/customer/orders")}
                >
                  <div className="dashboard-card-title">
                    Orders Processing
                  </div>

                  <div className="dashboard-card-value">
                    {stats.orders_processing}
                  </div>
                </div>


                <div
                  className="dashboard-card"
                  onClick={() => navigate("/customer/orders")}
                >
                  <div className="dashboard-card-title">
                    Orders Completed
                  </div>

                  <div className="dashboard-card-value">
                    {stats.orders_completed}
                  </div>
                </div>

              </div>


              <div
                className="dashboard-card dashboard-analyze"
                onClick={() => navigate("/customer/analyze")}
              >
                Analyze Plant Diseases using our Prediction Model
              </div>

            </div>

          </div>


          {/* RIGHT SECTION */}

          <div className="dashboard-right">

            <h3 className="dashboard-info-title">
              Welcome to Evergreen Nest
            </h3>

            <p className="dashboard-info-text">
              Browse through our collection of indoor,
              medicinal, and flowering plants to find
              the perfect addition to your home or garden.
            </p>

            <p className="dashboard-info-text">
              Use your dashboard to quickly access your
              cart, track your orders, and explore plants
              available in the nursery.
            </p>

            <p className="dashboard-info-text">
              You can also analyze plant diseases using
              our built-in plant analysis feature to
              identify diseases and keep your plants
              healthy.
            </p>

          </div>

        </div>

      </div>
      

    </>
  )


}

export default CustomerDashboard