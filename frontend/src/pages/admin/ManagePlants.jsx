import { useState, useContext, useEffect } from "react"
import imageCompression from "browser-image-compression"
import Cropper from "react-easy-crop"
import { getCroppedImg } from "../../components/cropImage"
import { useRef } from "react"

import { apiRequest } from "../../services/api"
import { AlertContext } from "../../context/AlertContext"

import { API_URL } from "../../services/api"

import "../../styles/admin-manage-plants.css"

function ManagePlants() {

  const { showSuccess, showError } = useContext(AlertContext)

  const [view, setView] = useState("inventory")

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    category: "indoor",
    description: ""
  })

  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [plants, setPlants] = useState([])

  const [search, setSearch] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")

  const [editingPlant, setEditingPlant] = useState(null)
  const [rawImage, setRawImage] = useState(null)
  const [showCropper, setShowCropper] = useState(false)
  const [croppedImage, setCroppedImage] = useState(null)
  const [deletedPlant, setDeletedPlant] = useState('')

  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)

  const fileInputRef = useRef(null)
  const editFileInputRef = useRef(null)

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  // IMAGE HANDLING
  const handleImage = (e) => {

    const file = e.target.files[0]

    if (!file) {
      showError("Please select an image")
      return
    }

    const imageURL = URL.createObjectURL(file)

    setRawImage(imageURL)

    setShowCropper(true)

  }

  const finishCrop = async () => {

    try {

      const croppedBlob = await getCroppedImg(rawImage, croppedAreaPixels)

      const options = {
        maxSizeMB: 0.4,
        maxWidthOrHeight: 800,
        useWebWorker: true
      }

      const compressed = await imageCompression(croppedBlob, options)

      // EDIT MODE
      if (editingPlant?.editingImage) {

        setEditingPlant({
          ...editingPlant,
          newImage: compressed,
          editingImage: false
        })

      } else {

        setImageFile(compressed)
        setPreview(URL.createObjectURL(compressed))

      }

      // RESET CROPPER STATE
      setShowCropper(false)
      setRawImage(null)
      setCrop({ x: 0, y: 0 })
      setZoom(1)

      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
      if (editFileInputRef.current) {
        editFileInputRef.current.value = ""
      }

    } catch {

      showError("Image processing failed")

    }

  }

  const fetchPlants = async () => {

    const res = await apiRequest("/plants")

    if (!res.error) {
      setPlants(res)
    }

  }

  // EDIT IMAGE

  const handleEditImage = (e) => {

    const file = e.target.files[0]

    if (!file) return

    const imageURL = URL.createObjectURL(file)

    setRawImage(imageURL)

    setShowCropper(true)

    setEditingPlant({
      ...editingPlant,
      editingImage: true
    })

  }

  // SUBMIT

  const handleSubmit = async (e) => {

    e.preventDefault()

    if (!imageFile) {
      showError("Please upload an image")
      return
    }

    const formData = new FormData()

    formData.append("name", form.name)
    formData.append("price", form.price)
    formData.append("stock", form.stock)
    formData.append("category", form.category)
    formData.append("description", form.description)

    formData.append("image", imageFile)

    const res = await apiRequest(
      "/admin/plants",
      "POST",
      formData,
      true
    )

    if (!res.error) {

      showSuccess(`Plant [ ${form.name} ] added successfully`)

      setView('inventory')

      setForm({
        name: "",
        price: "",
        stock: "",
        category: "indoor",
        description: ""
      })

      setImageFile(null)
      setPreview(null)

      fetchPlants()

    }

  }

  // Delete Plant

  const deletePlant = async (plantId) => {

    const confirmDelete = confirm("Delete this plant?")

    if (!confirmDelete) return

    setDeletedPlant(plantId)

    const res = await apiRequest(`/admin/plants/${plantId}`, "DELETE")

    if (!res.error) {

      showSuccess(`Plant ID : [ ${deletedPlant} ] Deleted`)

      fetchPlants()

    }

  }

  // filtered plant list

  const filteredPlants = plants.filter((plant) => {

    const matchesSearch =
      plant.name.toLowerCase().includes(search.toLowerCase())

    const matchesCategory =
      filterCategory === "all" || plant.category === filterCategory

    return matchesSearch && matchesCategory

  })

  useEffect(() => {

    fetchPlants()

  }, [])

  return (

    <><div className="page-background admin-bg"></div>

      <div className="page-wrapper">
        <div className="admin-plants-page">



          <div className="admin-plants-layout">

            {/* ================= SIDEBAR ================= */}

            <div className="admin-plants-sidebar">

              <div
                className={`admin-plants-sidebar-item ${view === "inventory" ? "active" : ""}`}
                onClick={() => setView("inventory")}
              >
                Check Inventory
              </div>

              <div
                className={`admin-plants-sidebar-item ${view === "add" ? "active" : ""}`}
                onClick={() => setView("add")}
              >
                Add New Plant
              </div>

            </div>


            {/* ================= MAIN PANEL ================= */}

            <div className="admin-plants-glass">

              <div className="admin-plants-main">

                {/* ===== INVENTORY ===== */}

                {view === "inventory" && (

                  <div className="admin-inventory-panel">

                    <h2 className="admin-plants-title">
                      Plant Inventory
                    </h2>

                    <div className="inventory-controls">

                      <input
                        type="text"
                        placeholder="Search plant..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />

                      <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                      >
                        <option value="all">All Categories</option>
                        <option value="indoor">Indoor</option>
                        <option value="medicinal">Medicinal</option>
                        <option value="flowering">Flowering</option>
                      </select>

                    </div>


                    <div className="inventory-table-wrapper">

                      <table className="inventory-table">

                        <thead>

                          <tr>
                            <th>Image</th>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Actions</th>
                          </tr>

                        </thead>

                        <tbody>

                          {filteredPlants.map((plant) => (

                            <tr key={plant.id}>

                              <td>

                                <img
                                  src={`${API_URL}/uploads/${plant.image_url}`}
                                  className="inventory-thumb"
                                />

                              </td>

                              <td>{plant.id}</td>

                              <td>{plant.name}</td>

                              <td className="plant-desc">
                                {plant.description}
                              </td>

                              <td>{plant.category}</td>

                              <td>₹{plant.price}</td>

                              <td>

                                <span
                                  className={`stock-badge ${plant.stock === 0 ? "out" : plant.stock <= 5 ? "low" : "in"}`}
                                >
                                  {plant.stock}
                                </span>

                              </td>

                              <td>

                                <div className="inventory-actions">

                                  <button
                                    className="inventory-edit"
                                    onClick={() => setEditingPlant(plant)}
                                  >
                                    Edit
                                  </button>

                                  <button
                                    className="inventory-delete"
                                    onClick={() => deletePlant(plant.id)}
                                  >
                                    Delete
                                  </button>

                                </div>

                              </td>

                            </tr>

                          ))}

                        </tbody>

                      </table>

                    </div>

                  </div>

                )}


                {/* ===== EDIT MODAL ===== */}




                {/* ===== ADD NEW PLANT ===== */}

                {view === "add" && (

                  <div className="admin-add-plant">

                    <h2 className="admin-plants-title">
                      Add New Plant
                    </h2>

                    <form
                      className="admin-plant-form"
                      onSubmit={handleSubmit}
                    >

                      <label>Plant Name</label>

                      <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />

                      <label>Price (₹)</label>

                      <input
                        name="price"
                        type="number"
                        value={form.price}
                        onChange={handleChange}
                        required
                      />

                      <label>Stock Quantity</label>

                      <input
                        name="stock"
                        type="number"
                        value={form.stock}
                        onChange={handleChange}
                        required
                      />

                      <label>Category</label>

                      <select
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="indoor">Indoor</option>
                        <option value="medicinal">Medicinal</option>
                        <option value="flowering">Flowering</option>
                      </select>

                      <label>Description</label>

                      <textarea
                        name="description"
                        rows="3"
                        value={form.description}
                        onChange={handleChange}
                        required
                      />

                      <label>Plant Image</label>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImage}
                      />

                      {preview && (

                        <img
                          src={preview}
                          className="admin-plant-preview"
                        />

                      )}

                      <button type="submit">
                        Add Plant
                      </button>

                    </form>

                  </div>

                )}


                {/* ===== IMAGE CROPPER ===== */}



              </div>

            </div>

          </div>

        </div>
      </div>

      {editingPlant && (

        <div className="edit-modal">

          <div className="edit-box">

            <h3>Edit Plant</h3>

            <label>Plant Name</label>
            <input
              value={editingPlant.name}
              onChange={(e) =>
                setEditingPlant({
                  ...editingPlant,
                  name: e.target.value
                })
              }
            />

            <label>Price (₹)</label>
            <input
              type="number"
              value={editingPlant.price}
              onChange={(e) =>
                setEditingPlant({
                  ...editingPlant,
                  price: e.target.value
                })
              }
            />

            <label>Stock Quantity</label>
            <input
              type="number"
              value={editingPlant.stock}
              onChange={(e) =>
                setEditingPlant({
                  ...editingPlant,
                  stock: e.target.value
                })
              }
            />

            <label>Category</label>
            <select
              value={editingPlant.category}
              onChange={(e) =>
                setEditingPlant({
                  ...editingPlant,
                  category: e.target.value
                })
              }
            >
              <option value="indoor">Indoor</option>
              <option value="medicinal">Medicinal</option>
              <option value="flowering">Flowering</option>
            </select>

            <label>Description</label>
            <textarea
              rows="3"
              value={editingPlant.description}
              onChange={(e) =>
                setEditingPlant({
                  ...editingPlant,
                  description: e.target.value
                })
              }
            />

            <label>Plant Image</label>

            <input
              ref={editFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleEditImage}
            />

            {editingPlant.newImage && (

              <img
                src={URL.createObjectURL(editingPlant.newImage)}
                className="admin-plant-preview"
              />

            )}

            <div className="edit-actions">

              <button
                onClick={async () => {

                  const formData = new FormData()

                  formData.append("name", editingPlant.name)
                  formData.append("price", editingPlant.price)
                  formData.append("stock", editingPlant.stock)
                  formData.append("category", editingPlant.category)
                  formData.append("description", editingPlant.description)

                  if (editingPlant.newImage) {
                    formData.append("image", editingPlant.newImage)
                  }

                  const res = await apiRequest(
                    `/admin/plants/${editingPlant.id}`,
                    "PUT",
                    formData,
                    true
                  )

                  if (!res.error) {

                    showSuccess(`Plant ID : [ ${editingPlant.id} ] updated`)

                    setEditingPlant(null)

                    fetchPlants()

                  }

                }}
              >
                Save
              </button>

              <button
                onClick={() => setEditingPlant(null)}
              >
                Cancel
              </button>

            </div>

          </div>

        </div>

      )}

      {showCropper && (

        <div className="cropper-modal">

          <div className="cropper-container">

            <div className="cropper-header">

              <button
                onClick={finishCrop}
                className="cropper-btn crop"
              >
                Crop
              </button>

              <button
                onClick={() => {

                  setShowCropper(false)
                  setRawImage(null)

                  setCrop({ x: 0, y: 0 })
                  setZoom(1)

                }}
                className="cropper-btn cancel"
              >
                Cancel
              </button>

            </div>

            <div className="cropper-area">

              <Cropper
                image={rawImage}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />

            </div>

            <div className="cropper-footer">

              <div className="zoom-controls">

                <button
                  onClick={() => setZoom(Math.max(1, zoom - 0.1))}
                >
                  −
                </button>

                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                />

                <button
                  onClick={() => setZoom(Math.min(3, zoom + 0.1))}
                >
                  +
                </button>

              </div>

            </div>

          </div>

        </div>

      )}
    </>

  )

}

export default ManagePlants