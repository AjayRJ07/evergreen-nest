import { useEffect, useState, useContext } from "react"
import { apiRequest, API_URL } from "../../services/api"
import { AlertContext } from "../../context/AlertContext"

import "../../styles/admin-view-users.css"

function ViewUsers() {

  const { showSuccess, showError } = useContext(AlertContext)

  const [users, setUsers] = useState([])
  const [search, setSearch] = useState("")

  const [selectedUser, setSelectedUser] = useState(null)
  const [userOrders, setUserOrders] = useState([])

  const fetchUsers = async () => {

    const res = await apiRequest("/admin/users")

    if (!res.error) {
      setUsers(res)
    }

  }

  // open modal

  const openUser = async (user) => {

    setSelectedUser(user)

    const res = await apiRequest(`/admin/users/${user.id}/orders`)

    if (!res.error) {
      setUserOrders(res)
    }
    else {
      showError(res.error)
    }

  }

  //update order status

  const updateStatus = async (orderId, status) => {

    const res = await apiRequest(
      `/admin/orders/${orderId}/status`,
      "PUT",
      { status }
    )

    if (!res.error) {

      showSuccess(`Order ID [ ${orderId} ] status updated to [ ${status} ]`)

      const refreshed = await apiRequest(`/admin/users/${selectedUser.id}/orders`)

      if (!refreshed.error) {
        setUserOrders(refreshed)
      }

    }

  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const disableUser = async (id) => {

    const res = await apiRequest(`/admin/users/${id}/disable`, "PUT")

    if (!res.error) {

      showSuccess(`User ID : [ ${id} ] disabled`)

      fetchUsers()

      setSelectedUser(prev => ({
        ...prev,
        is_active: 0
      }))

    }

  }

  const enableUser = async (id) => {

    const res = await apiRequest(`/admin/users/${id}/enable`, "PUT")

    if (!res.error) {

      showSuccess(`User ID : [ ${id} ] enabled`)

      fetchUsers()

      setSelectedUser(prev => ({
        ...prev,
        is_active: 1
      }))

    }

  }

  const filteredUsers = users.filter((user) => {

    const row = Object.values(user).join(" ").toLowerCase()

    return row.includes(search.toLowerCase())

  })

  function formatTimestamp(ts) {

    const date = new Date(ts)

    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    })

  }

  const closeModular = () => {
    setSelectedUser(null)
    fetchUsers()
  }

  return (

    <><div className="page-background admin-bg"></div>

      <div className="admin-users-page">

        <div className="admin-users-glass">

          <h2 className="admin-users-title">
            Registered Users
          </h2>

          <input
            className="admin-users-search"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="admin-users-table-wrapper">

            <table className="admin-users-table">

              <thead>

                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Orders</th>
                  <th>Processing</th>
                  <th>Completed</th>
                  <th>Cancelled</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {filteredUsers
                  .filter(user => user.name !== "Admin")
                  .map((user) => (

                    <tr key={user.id}>

                      <td>{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>

                      <td>{user.total_orders || 0}</td>
                      <td>{user.processing || 0}</td>
                      <td>{user.completed || 0}</td>
                      <td>{user.cancelled || 0}</td>

                      <td>

                        <span
                          className={
                            user.is_active
                              ? "user-status active"
                              : "user-status disabled"
                          }
                        >

                          {user.is_active ? "Active" : "Disabled"}

                        </span>

                      </td>

                      <td>

                        <button
                          className="user-manage-btn"
                          onClick={() => openUser(user)}
                        >
                          Manage
                        </button>

                      </td>

                    </tr>

                  ))}

              </tbody>

            </table>

          </div>

        </div>


        {/* ================= USER MODAL ================= */}

        {selectedUser && (

          <div className="user-modal">

            <div className="user-modal-box">

              <h3>User Orders</h3>

              <div className="user-controls">

                <div className="user-info">

                  <strong>{selectedUser.name}</strong>
                  <span>{selectedUser.email}</span>

                </div>

                {selectedUser.is_active ? (

                  <button
                    className="user-disable"
                    onClick={() => disableUser(selectedUser.id)}
                  >
                    Disable User
                  </button>

                ) : (

                  <button
                    className="user-enable"
                    onClick={() => enableUser(selectedUser.id)}
                  >
                    Enable User
                  </button>

                )}

              </div>


              <div className="user-orders-grid">

                {userOrders.map((order) => (

                  <div key={order.order_id} className="order-card">

                    <div className="order-header">

                      <span>Order #{order.order_id}</span>

                      <span>
                        ₹{order.total_amount}
                      </span>

                    </div>

                    <div className="order-items">

                      {order.items.map((item, index) => (

                        <div key={index} className="order-item">

                          <div className="order-item-left">

                            <img
                              src={`${API_URL}/uploads/${item.image}`}
                              alt={item.plant_name}
                              className="order-item-thumb"
                            />

                            <span className="order-item-name">
                              {item.plant_name}
                            </span>

                          </div>

                          <span className="order-item-qty">
                            x{item.quantity}
                          </span>

                          <span className="order-item-price">
                            ₹{item.price * item.quantity}
                          </span>

                        </div>

                      ))}

                    </div>

                    <div className="order-controls">

                      <span className="order-status">
                        Order Status
                      </span>

                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateStatus(order.order_id, e.target.value)
                        }
                      >

                        <option value="processing">Processing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>

                      </select>

                    </div>

                  </div>

                ))}

              </div>

              <button
                className="modal-close"
                onClick={() => closeModular()}
              >
                Close
              </button>

            </div>

          </div>

        )}

      </div>
    </>
  )

}

export default ViewUsers