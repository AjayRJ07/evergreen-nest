import { useContext } from "react"
import { AuthContext } from "./context/AuthContext"

import Header from "./components/Header"
import HeaderCustomer from "./components/HeaderCustomer"
import HeaderAdmin from "./components/HeaderAdmin"

import Footer from "./components/Footer"
import AppRoutes from "./routes/AppRoutes"

import './styles/global.css'

function App() {

  const { role } = useContext(AuthContext)

  let HeaderComponent = Header

  if (role === "user") HeaderComponent = HeaderCustomer
  if (role === "admin") HeaderComponent = HeaderAdmin

  return (
    <div className="page-body">
      <HeaderComponent />
      <div className="main-content" >
        < AppRoutes />
      </div>
      <Footer />
    </div>
  )
}

export default App