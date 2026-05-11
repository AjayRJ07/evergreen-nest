import { useContext } from "react"
import { Navigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContext"

function PublicRoute({ children }) {

const { role } = useContext(AuthContext)

if (role === "user") {
return <Navigate to="/customer/dashboard" />
}

if (role === "admin") {
return <Navigate to="/admin/dashboard" />
}

return children
}

export default PublicRoute
