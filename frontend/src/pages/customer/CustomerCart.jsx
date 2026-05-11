import { useEffect, useState, useContext } from "react"
import { apiRequest, API_URL } from "../../services/api"
import { AlertContext } from "../../context/AlertContext"
import "../../styles/customer-cart.css"
import { useNavigate } from "react-router-dom"

function CustomerCart() {

  const { showError, showSuccess } = useContext(AlertContext)

  const [cart, setCart] = useState([])

  const navigate = useNavigate()

  const loadCart = async () => {

    const res = await apiRequest("/cart")

    if (!res.error) {
      setCart(res)
    } else {
      showError(res.error)
    }

  }

  useEffect(() => {
    loadCart()
  }, [])


  const updateQuantity = async (cartItemId, newQty) => {

    if (newQty < 1) return

    const res = await apiRequest(
      `/cart/update/${cartItemId}`,
      "PUT",
      { quantity: newQty }
    )

    if (!res.error) {
      loadCart()
    } else {
      showError(res.error)
    }

  }


  const removeItem = async (cartItemId) => {

    if (!window.confirm("Remove this item from cart?")) {
      return
    }

    const res = await apiRequest(`/cart/remove/${cartItemId}`, "DELETE")

    if (!res.error) {

      showSuccess("Item removed from cart")
      loadCart()
    } else {
      showError(res.error)
    }

  }


  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )


  return (

    <>

      <div className="page-background customer-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">

        <div className="cart-glass-container">

          <h2 className="customer-cart-title">
            Your Cart
          </h2>

          {cart.length === 0 && (
            <p className="cart-empty">Your cart is empty</p>
          )}

          {cart.map(item => {

            const subtotal = item.price * item.quantity

            return (

              <div key={item.cart_item_id} className="cart-item">

                <img
                  src={`${API_URL}/uploads/${item.image_url}`}
                  alt={item.name}
                  className="cart-item-image"
                />

                <div className="cart-item-info">

                  <div className="cart-item-name">
                    {item.name}
                  </div>

                  {item.quantity > item.stock && (
                    <div className="cart-stock-warning">
                      Only {item.stock} left in stock
                    </div>
                  )}

                  <div className="cart-quantity-controls">

                    <button
                      onClick={() =>
                        updateQuantity(item.cart_item_id, item.quantity - 1)
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item.cart_item_id, item.quantity + 1)
                      }
                    >
                      +
                    </button>

                  </div>

                </div>

                <div className="cart-item-right">

                  <div className="cart-subtotal">
                    ₹{subtotal}
                  </div>

                  <button
                    className="cart-remove-btn"
                    onClick={() => removeItem(item.cart_item_id)}
                  >
                    Remove
                  </button>

                </div>

              </div>

            )

          })}

          {cart.length > 0 && (

            <div className="cart-summary">

              <div className="cart-total">
                Total: ₹{cartTotal}
              </div>

              <button
                className="cart-checkout-btn"
                disabled={cart.some(item => item.quantity > item.stock)}
                onClick={async () => {

                  if (!window.confirm(`Please confirm checkout`)) {
                    return
                  }

                  const res = await apiRequest("/checkout", "POST", {})

                  if (!res.error) {
                    showSuccess(`Order #${res.order_id} placed successfully`)
                    navigate("/customer/orders")
                    loadCart()
                  } else {
                    showError(res.error)
                  }

                }}
              >
                Proceed to Checkout
              </button>

            </div>

          )}

        </div>

      </div>

    </>

  )

}

export default CustomerCart