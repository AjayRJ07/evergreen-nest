import { useState, useEffect } from "react"
import { apiRequest } from "../../services/api"
import { useContext } from "react"
import { AlertContext } from "../../context/AlertContext"
import { useNavigate } from "react-router-dom"
import { useRef } from "react"
import { API_URL } from '../../services/api'

import "../../styles/shop.css"

function CustomerShop() {

  const [plants, setPlants] = useState([])
  const [category, setCategory] = useState("indoor")
  const [addedItem, setAddedItem] = useState(null)
  const { showSuccess } = useContext(AlertContext)

  const [selectedPlant, setSelectedPlant] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const plantImageRef = useRef(null)

  const cartRef = useRef(null)

  const navigate = useNavigate()

  const [cartSummary, setCartSummary] = useState({
    items: 0,
    total: 0
  })

  const fetchPlants = async () => {


    const res = await apiRequest("/plants")

    if (!res.error) {
      setPlants(res)
    }


  }

  const fetchCartSummary = async () => {

    const res = await apiRequest("/cart")

    if (!res.error) {

      const items = res.reduce((sum, i) => sum + i.quantity, 0)

      const total = res.reduce((sum, i) => sum + i.quantity * i.price, 0)

      setCartSummary({
        items,
        total
      })

    }

  }

  const flyToCart = (imgElement) => {

    if (!imgElement || !cartRef.current) return

    const imgRect = imgElement.getBoundingClientRect()
    const cartRect = cartRef.current.getBoundingClientRect()

    const flyingImg = imgElement.cloneNode(true)

    flyingImg.style.position = "fixed"
    flyingImg.style.left = imgRect.left + "px"
    flyingImg.style.top = imgRect.top + "px"
    flyingImg.style.width = imgRect.width + "px"
    flyingImg.style.height = imgRect.height + "px"
    flyingImg.style.transition = "all 0.7s ease"
    flyingImg.style.zIndex = "999"

    document.body.appendChild(flyingImg)

    requestAnimationFrame(() => {

      flyingImg.style.left = cartRect.left + "px"
      flyingImg.style.top = cartRect.top + "px"
      flyingImg.style.width = "30px"
      flyingImg.style.height = "30px"
      flyingImg.style.opacity = "0.3"

    })

    setTimeout(() => {
      flyingImg.remove()
    }, 700)

  }

  const filteredPlants = plants.filter(
    (plant) => plant.category === category
  )

  useEffect(() => {
    fetchPlants()
    fetchCartSummary()
  }, [])

  return (

    <>

      <div className="page-background customer-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">


        <div className="shop-layout">


          {/* SIDEBAR */}

          <div className="shop-sidebar">

            <h3 className="shop-sidebar-title">
              Categories
            </h3>

            <div
              className={`shop-category ${category === "indoor" ? "active" : ""}`}
              onClick={() => setCategory("indoor")}
            >
              <img className="category-image" src="/categories/indoor.png" />
              <span>Indoor Plants</span>
            </div>

            <div
              className={`shop-category ${category === "medicinal" ? "active" : ""}`}
              onClick={() => setCategory("medicinal")}
            >
              <img className="category-image" src="/categories/medicinal.jpg" />
              <span>Medicinal Plants</span>
            </div>

            <div
              className={`shop-category ${category === "flowering" ? "active" : ""}`}
              onClick={() => setCategory("flowering")}
            >
              <img className="category-image" src="/categories/flowering.jpg" />
              <span>Flowering Plants</span>
            </div>

          </div>



          {/* SHOP GRID PANEL */}

          <div className="shop-main">

            <div className="shop-grid">

              {filteredPlants.map((plant) => (

                <div key={plant.id} className="plant-card">

                  <img
                    src={`${API_URL}/uploads/${plant.image_url}`}
                    alt={plant.name}
                    className="plant-image"
                  />

                  <div className="plant-info">

                    <h3 className="plant-name">
                      {plant.name}
                    </h3>

                    <div className="plant-meta">

                      <span className="plant-price">
                        ₹{plant.price}
                      </span>

                      <span
                        className={`plant-stock ${plant.stock === 0 ? "out" : plant.stock <= 5 ? "low" : "in"}`}
                      >
                        {plant.stock === 0
                          ? "Out of stock"
                          : `Stock: ${plant.stock}`}
                      </span>

                    </div>

                    <button
                      className="plant-add-btn"
                      disabled={plant.stock === 0}
                      onClick={(e) => {

                        plantImageRef.current = e.currentTarget
                          .closest(".plant-card")
                          .querySelector(".plant-image")

                        setSelectedPlant(plant)
                        setQuantity(1)

                      }}
                    >

                      {plant.stock === 0
                        ? "Unavailable"
                        : addedItem === plant.id
                          ? "✓ Added"
                          : "Add to Cart"}

                    </button>

                  </div>

                </div>

              ))}

            </div>

          </div>

        </div>


      </div>

      {/* CART POPUP */}

      {selectedPlant && (


        <div className="cart-popup">

          <div className="cart-popup-box">

            <h3>{selectedPlant.name}</h3>

            <p>Select quantity</p>

            <p className="popup-stock">
              Stock available: {selectedPlant.stock}
            </p>

            <div className="quantity-selector">

              <button onClick={() => quantity > 1 && setQuantity(quantity - 1)}>
                −
              </button>

              <span>{quantity}</span>

              <button
                onClick={() =>
                  quantity < selectedPlant.stock && setQuantity(quantity + 1)
                }
              >
                +
              </button>

            </div>

            <div className="popup-buttons">

              <button
                onClick={async () => {

                  const res = await apiRequest("/cart/add", "POST", {
                    plant_id: selectedPlant.id,
                    quantity
                  })

                  if (!res.error) {

                    flyToCart(plantImageRef.current)

                    showSuccess(
                      `[ ${quantity} ] of [ ${selectedPlant.name} ] added to cart`
                    )

                    fetchCartSummary()

                  }

                  setSelectedPlant(null)

                }}
              >
                Add to Cart
              </button>

              <button onClick={() => setSelectedPlant(null)}>
                Cancel
              </button>

            </div>

          </div>

        </div>


      )}

      {/* FLOATING CART */}

      <div
        ref={cartRef}
        className="floating-cart"
        onClick={() => navigate("/customer/cart")}
      >

        <span className="cart-count">
          {cartSummary.items}
        </span>

        🛒

        <div className="cart-total">
          ₹{cartSummary.total}
        </div>


      </div>

    </>

  )

}

export default CustomerShop
