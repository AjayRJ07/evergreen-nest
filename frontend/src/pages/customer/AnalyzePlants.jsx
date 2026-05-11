import { useState, useContext, useEffect, useRef } from "react"
import Cropper from "react-easy-crop"
import imageCompression from "browser-image-compression"

import { getCroppedImg } from "../../components/cropImage"
import { apiRequest, API_URL } from "../../services/api"
import { AlertContext } from "../../context/AlertContext"

import "../../styles/customer-analyze.css"

function AnalyzePlants() {

  const { showError, showSuccess } = useContext(AlertContext)

  const [view, setView] = useState("predict")
  const [predictions, setPredictions] = useState([])

  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)

  const [rawImage, setRawImage] = useState(null)
  const [showCropper, setShowCropper] = useState(false)

  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)

  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)

  const fileInputRef = useRef(null)

  const onCropComplete = (_, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }

  // ===============================
  // SELECT IMAGE
  // ===============================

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

  // ===============================
  // FINISH CROP + COMPRESS
  // ===============================

  const finishCrop = async () => {

    try {

      const croppedBlob = await getCroppedImg(rawImage, croppedAreaPixels)

      const options = {
        maxSizeMB: 0.4,
        maxWidthOrHeight: 800,
        useWebWorker: true
      }

      const compressed = await imageCompression(croppedBlob, options)

      setImageFile(compressed)
      setPreview(URL.createObjectURL(compressed))

      setShowCropper(false)
      setRawImage(null)

      setCrop({ x: 0, y: 0 })
      setZoom(1)

    } catch {

      showError("Image processing failed")

    }

  }

  // ===============================
  // RUN PREDICTION
  // ===============================

  const runPrediction = async () => {

    if (!imageFile) {
      showError("Upload an image first")
      return
    }

    const formData = new FormData()
    formData.append("image", imageFile)

    const res = await apiRequest(
      "/predict-disease",
      "POST",
      formData,
      true
    )

    if (!res.error) {

      showSuccess("Analysis Completed")

      setView("history")

      setPreview(null)
      setImageFile(null)

      fetchPredictions()

      setView("history")

    } else {

      showError(res.error)

    }

  }

  // ===============================
  // FETCH USER HISTORY
  // ===============================

  const fetchPredictions = async () => {

    const res = await apiRequest(
      "/predictions/my",
      "GET",
      null,
      true
    )

    if (!res.error) {

      setPredictions(res)

    }

  }

  useEffect(() => {

    fetchPredictions()

  }, [])

  return (

    <>

      <div className="page-background customer-bg"></div>
      <div className="page-overlay"></div>

      <div className="page-content">

        <div className="analyze-layout">

          {/* SIDEBAR */}

          <div className="analyze-sidebar">

            <div
              className={`analyze-sidebar-item ${view === "predict" ? "active" : ""}`}
              onClick={() => setView("predict")}
            >
              Predict Plant
            </div>

            <div
              className={`analyze-sidebar-item ${view === "history" ? "active" : ""}`}
              onClick={() => setView("history")}
            >
              Past Predictions
            </div>

          </div>


          {/* MAIN PANEL */}

          <div className="analyze-main">

            {/* ================= PREDICT ================= */}

            {view === "predict" && (

              <div className="analyze-section">

                <h2 className="analyze-title">
                  Analyze Plant Disease [Upload leaf sample of deseased plant]
                </h2>

                <div className="analyze-upload">

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                  />

                  {preview && (

                    <img
                      src={preview}
                      className="analyze-preview"
                    />

                  )}

                  <button
                    className="analyze-btn"
                    onClick={runPrediction}
                  >
                    Analyze Plant
                  </button>

                </div>

              </div>

            )}


            {/* ================= HISTORY ================= */}

            {view === "history" && (

              <div className="analyze-section">

                <h2 className="analyze-title">
                  Past Predictions
                </h2>

                <div className="prediction-grid">

                  {predictions.map(p => (

                    <div key={p.id} className="prediction-card">

                      <img
                        src={`${API_URL}/${p.image_path}`}
                        className="prediction-image"
                      />

                      <div className="prediction-info">

                        <div className="prediction-disease">
                          {p.predicted_disease}
                        </div>

                        <div className="prediction-status" style={{
                          color: p.status === "Diseased" ? "#ff3737" : "#53ff28"
                        }} >
                          Status: {p.status}
                        </div>

                        <div className="admin-confidence"
                          style={{
                            color: p.confidence < 50
                              ? "#ef4444"
                              : p.confidence < 75
                                ? "#f59e0b"
                                : "#10b981"
                          }}>
                          Confidence: {p.confidence}%
                          <div className="confidence-bar">
                            <div
                              className="confidence-fill"
                              style={{
                                width: `${p.confidence}%`,
                                backgroundColor:
                                  p.confidence < 50
                                    ? "#ef4444"
                                    : p.confidence < 75
                                      ? "#f59e0b"
                                      : "#10b981"
                              }}
                            ></div>
                          </div>
                        </div>

                        <div className="prediction-treatment">
                          {p.treatment}
                        </div>

                      </div>

                    </div>

                  ))}

                </div>

              </div>

            )}

          </div>

        </div>

      </div>


      {/* ================= CROP MODAL ================= */}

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

          </div>

        </div>

      )}

    </>

  )



}

export default AnalyzePlants