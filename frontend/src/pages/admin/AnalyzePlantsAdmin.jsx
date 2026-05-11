import { useState, useContext, useEffect, useRef } from "react"
import Cropper from "react-easy-crop"
import imageCompression from "browser-image-compression"

import { getCroppedImg } from "../../components/cropImage"
import { apiRequest, API_URL } from "../../services/api"
import { AlertContext } from "../../context/AlertContext"

import "../../styles/admin-analyze-plants.css"

function AnalyzePlantsAdmin() {

    const { showError, showSuccess } = useContext(AlertContext)

    const [view, setView] = useState("predict")
    const [predictions, setPredictions] = useState([])

    const [imageFile, setImageFile] = useState(null)
    const [preview, setPreview] = useState(null)

    const [rawImage, setRawImage] = useState(null)
    const [showCropper, setShowCropper] = useState(false)

    const [searchTerm, setSearchTerm] = useState("")

    const [crop, setCrop] = useState({ x: 0, y: 0 })
    const [zoom, setZoom] = useState(1)

    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)

    const fileInputRef = useRef(null)

    const onCropComplete = (_, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels)
    }

    // =============================
    // SELECT IMAGE
    // =============================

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

    // =============================
    // CROP + COMPRESS
    // =============================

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

    // =============================
    // RUN PREDICTION
    // =============================

    const runPrediction = async () => {

        if (!imageFile) {
            showError("Upload an image first")
            return
        }

        showSuccess(`Sample Analysis in Progress.`)

        showSuccess('You will be redirected when analysis is complete.');

        const formData = new FormData()
        formData.append("image", imageFile)

        const res = await apiRequest(
            "/predict-disease",
            "POST",
            formData,
            true
        )

        if (!res.error) {

            showSuccess("Prediction completed!")

            setPreview(null)
            setImageFile(null)

            fetchPredictions()

            setView("history")


        } else {

            showError(res.error)

        }

    }

    // =============================
    // FETCH ALL PREDICTIONS
    // =============================

    const fetchPredictions = async () => {

        const res = await apiRequest(
            "/predictions/all",
            "GET",
            null,
            true
        )
        console.log(res)

        if (!res.error) {

            setPredictions(res)

        }

    }

    const filteredPredictions = predictions.filter((p) => {

        const keyword = searchTerm.toLowerCase()

        return (
            p.predicted_disease?.toLowerCase().includes(keyword) ||
            p.username?.toLowerCase().includes(keyword) ||
            p.user_email?.toLowerCase().includes(keyword) ||
            String(p.user_id).includes(keyword) ||
            p.status?.toLowerCase().includes(keyword)
        )

    })

    useEffect(() => {

        fetchPredictions()

    }, [])

    return (

        <>
            <div className="page-background admin-bg"></div>

            <div className="page-wrapper">

                <div className="admin-analyze-layout">

                    {/* ================= SIDEBAR ================= */}

                    <div className="admin-analyze-sidebar">

                        <div
                            className={`admin-analyze-sidebar-item ${view === "predict" ? "active" : ""}`}
                            onClick={() => setView("predict")}
                        >
                            Analyze Plant
                        </div>

                        <div
                            className={`admin-analyze-sidebar-item ${view === "history" ? "active" : ""}`}
                            onClick={() => setView("history")}
                        >
                            All Predictions
                        </div>

                    </div>


                    {/* ================= MAIN PANEL ================= */}

                    <div className="admin-analyze-main">

                        {/* ===== PREDICT ===== */}

                        {view === "predict" && (

                            <div className="admin-analyze-section">

                                <h2 className="admin-analyze-title">
                                    Analyze Plant Disease [Upload leaf sample of deseased plant]
                                </h2>

                                <div className="admin-analyze-upload">

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImage}
                                    />

                                    {preview && (

                                        <img
                                            src={preview}
                                            className="admin-analyze-preview"
                                        />

                                    )}

                                    <button
                                        className="admin-analyze-btn"
                                        onClick={runPrediction}
                                    >
                                        Analyze Plant
                                    </button>

                                </div>

                            </div>

                        )}


                        {/* ===== HISTORY ===== */}

                        {view === "history" && (

                            <div className="admin-analyze-section">

                                <h2 className="admin-analyze-title">
                                    All Plant Predictions
                                </h2>

                                <div className="admin-prediction-grid">

                                    {filteredPredictions.map(p => (

                                        <div key={p.id} className="admin-prediction-card">

                                            <img
                                                src={`${API_URL}/${p.image_path}`}
                                                className="admin-prediction-image"
                                            />

                                            <div className="admin-prediction-info">

                                                <div className="admin-user-info">
                                                    <span>User ID:</span> {p.user_id}
                                                </div>

                                                <div className="admin-user-info">
                                                    <span>Username:</span> {p.username || "Unknown"}
                                                </div>

                                                <div className="admin-user-info">
                                                    <span>Email:</span> {p.user_email || "Unknown"}
                                                </div>

                                                <div className="admin-disease">
                                                    {p.predicted_disease}
                                                </div>

                                                <div className="admin-status"
                                                    style={{
                                                        color: p.status === "Diseased" ? "#ff3737" : "#53ff28"
                                                    }}>
                                                    Status: {p.status}
                                                </div>

                                                <div
                                                    className="admin-confidence"
                                                    style={{
                                                        color:
                                                            p.confidence < 50
                                                                ? "#ef4444"
                                                                : p.confidence < 75
                                                                    ? "#f59e0b"
                                                                    : "#10b981"
                                                    }}
                                                >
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

                                                <div className="admin-treatment">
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

export default AnalyzePlantsAdmin