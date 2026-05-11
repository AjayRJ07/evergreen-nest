import { useEffect, useState, useContext } from "react"
import { apiRequest, API_URL } from "../../services/api"
import { AlertContext } from "../../context/AlertContext"
import "../../styles/customer-orders.css"

function OrderHistory() {

  const { showError, showSuccess } = useContext(AlertContext)

  const [orders, setOrders] = useState([])
  const [deletedOrder, setDeletedOrder] = useState('')

  const loadOrders = async () => {

    const res = await apiRequest("/orders/my")

    if (!res.error) {
      setOrders(res)
    } else {
      showError(res.error)
    }

  }

  useEffect(() => {
    loadOrders()
  }, [])

  const cancelOrder = async (orderId) => {

    setDeletedOrder(orderId)

    const res = await apiRequest(
      `/orders/${orderId}/cancel`,
      "PUT"
    )

    if (!res.error) {
      showSuccess(`Order ID : [ ${orderId} ] cancelled`)
      loadOrders()
    } else {
      showError(res.error)
    }

  }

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

  return (

    <>

      <div className="page-background customer-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">

        <div className="orders-glass-container">

          <h2 className="customer-orders-title">
            My Orders
          </h2>

          {orders.length === 0 && (
            <p className="orders-empty">No orders yet</p>
          )}

          <div className="orders-table-wrapper">

            <table className="customer-orders-table">

              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>

                {orders.map(order => (

                  <tr key={order.order_id}>

                    <td className="order-id">
                      #{order.order_id}
                    </td>

                    <td className="order-items-cell">

                      {order.items.map((item, index) => (

                        <div key={index} className="order-item-tile">

                          <img
                            src={`${API_URL}/uploads/${item.image}`}
                            alt={item.plant}
                            className="order-item-image"
                          />

                          <div className="order-item-info">

                            <div className="order-item-name">
                              {item.plant}
                            </div>

                            <div className="order-item-qty">
                              Qty: {item.quantity}
                            </div>

                            <div className="order-item-total">
                              ₹{item.price * item.quantity}
                            </div>

                          </div>

                        </div>

                      ))}

                    </td>

                    <td className="order-total">
                      ₹{order.total_amount}
                    </td>

                    <td>

                      {order.status === "processing" ? (

                        <select
                          className="order-status-dropdown"
                          value={order.status}
                          onChange={(e) => {

                            if (e.target.value === "cancelled") {

                              if (!window.confirm(`Confirm cancellation?`)) {
                                return
                              }

                              cancelOrder(order.order_id)

                            }

                          }}
                        >
                          <option value="processing">Processing</option>
                          <option value="cancelled">Cancel Order</option>
                        </select>

                      ) : (

                        <span className={`order-status ${order.status}`}>
                          {order.status}
                        </span>

                      )}

                    </td>

                    <td className="order-date">
                      {formatTimestamp(order.created_at)}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      </div>

    </>

  )

}

export default OrderHistory