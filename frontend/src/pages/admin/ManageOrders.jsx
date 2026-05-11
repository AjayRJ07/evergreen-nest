import { useEffect, useState, useContext } from "react"
import { apiRequest, API_URL } from "../../services/api"
import { AlertContext } from "../../context/AlertContext"
import "../../styles/admin-orders.css"

function ManageOrders() {

    const { showSuccess, showError } = useContext(AlertContext)

    const [orders, setOrders] = useState([])
    const [filter, setFilter] = useState("all")

    const loadOrders = async () => {

        const res = await apiRequest("/admin/orders")

        if (!res.error) {
            setOrders(res)
        } else {
            showError(res.error)
        }

    }

    useEffect(() => {
        loadOrders()
    }, [])

    const updateStatus = async (orderId, status) => {

        const res = await apiRequest(
            `/admin/orders/${orderId}/status`,
            "PUT",
            { status }
        )

        if (!res.error) {
            showSuccess(` Order : [ ${orderId} ] status updated to [ ${status} ]`)
            loadOrders()
        } else {
            showError(res.error)
        }

    }

    const filteredOrders =
        filter === "all"
            ? orders
            : orders.filter(o => o.status === filter)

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
            <div className="page-background admin-bg"></div>

            <div className="page-wrapper">

                <div className="admin-orders-page">

                    <div className="admin-orders-glass">

                        <div className="admin-orders-main">

                            <h2 className="admin-orders-title">
                                Manage Orders
                            </h2>

                            <div className="admin-orders-toolbar">

                                <label>Status Filter:</label>

                                <select
                                    className="admin-orders-filter"
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                >
                                    <option value="all">All Orders</option>
                                    <option value="processing">Processing</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>

                            </div>

                            <div className="admin-orders-table-wrapper">

                                <table className="admin-orders-table">

                                    <thead>

                                        <tr>
                                            <th>Order ID</th>
                                            <th>User</th>
                                            <th>Items</th>
                                            <th>Total</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {filteredOrders.map(order => (

                                            <tr key={order.order_id}>

                                                <td>{order.order_id}</td>

                                                <td>{order.user}</td>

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
                                                                    Item total : ₹{item.price * item.quantity}
                                                                </div>

                                                            </div>

                                                        </div>

                                                    ))}

                                                </td>

                                                <td>₹{order.total_amount}</td>

                                                <td>

                                                    <select
                                                        className="order-status-dropdown"
                                                        value={order.status}
                                                        onChange={(e) =>
                                                            updateStatus(order.order_id, e.target.value)
                                                        }
                                                    >
                                                        <option value="processing">Processing</option>
                                                        <option value="completed">Completed</option>
                                                        <option value="cancelled">Cancelled</option>
                                                    </select>

                                                </td>

                                                <td>{formatTimestamp(order.created_at)}</td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </>

    )

}

export default ManageOrders