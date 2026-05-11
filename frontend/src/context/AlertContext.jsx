import { createContext, useState } from "react"
import "../styles/alertcontext.css"

export const AlertContext = createContext()

export const AlertProvider = ({ children }) => {

    /* =========================
       ERROR POPUP STATE
    ========================= */

    const [errorAlert, setErrorAlert] = useState(null)
    const [errorVisible, setErrorVisible] = useState(false)

    /* =========================
       SUCCESS TOAST STACK
    ========================= */

    const [toasts, setToasts] = useState([])

    /* =========================
       ERROR ALERT
    ========================= */

    const showError = (message) => {

        if (errorVisible) return

        setErrorAlert(message)
        setErrorVisible(true)

    }

    const closeError = () => {

        setErrorVisible(false)

        setTimeout(() => {
            setErrorAlert(null)
        }, 200)

    }

    /* =========================
       SUCCESS TOAST (STACKING)
    ========================= */

    const showSuccess = (message) => {

        const id = crypto.randomUUID()

        const newToast = {
            id,
            message,
            fade: false
        }

        setToasts(prev => [...prev, newToast])

        /* start fade */

        setTimeout(() => {
            setToasts(prev =>
                prev.map(t =>
                    t.id === id ? { ...t, fade: true } : t
                )
            )
        }, 2500)

        /* remove toast */

        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id))
        }, 3300)

    }

    return (
        <AlertContext.Provider value={{ showError, showSuccess }}>

            {children}

            {/* =========================
          ERROR POPUP
      ========================= */}

            {errorAlert && errorVisible && (
                <div className="alert-overlay">
                    <div className="alert-box">
                        <h3 className="alert-title">Notice</h3>
                        <p>{errorAlert}</p>
                        <button onClick={closeError}>OK</button>
                    </div>
                </div>
            )}

            {/* =========================
          SUCCESS TOAST STACK
      ========================= */}

            <div className="toast-container">

                {toasts.map((toast, index) => (
                    <div
                        key={toast.id}
                        className={`toast-success ${toast.fade ? "fade-out" : ""}`}
                        style={{ bottom: `${20 + index * 60}px` }}
                    >
                        {toast.message}
                    </div>
                ))}

            </div>

        </AlertContext.Provider>
    )
}