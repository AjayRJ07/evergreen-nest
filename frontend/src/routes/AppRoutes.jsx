import { Routes, Route } from "react-router-dom"

import ProtectedRoute from "./ProtectedRoute"
import PublicRoute from "./PublicRoute"

/* CUSTOMER PAGES */
import CustomerShop from "../pages/customer/CustomerShop"
import CustomerCart from "../pages/customer/CustomerCart"
import AnalyzePlants from "../pages/customer/AnalyzePlants"
import CustomerDashboard from "../pages/customer/CustomerDashboard"
import OrderHistory from "../pages/customer/OrderHistory"
import CustomerProfile from "../pages/customer/CustomerProfile"

/* ADMIN PAGES */
import ViewUsers from "../pages/admin/ViewUsers"
import CheckEventLog from "../pages/admin/CheckEventLog"
import GenerateReport from "../pages/admin/GenerateReport"
import AdminDashboard from "../pages/admin/AdminDashboard"
import ManagePlants from "../pages/admin/ManagePlants"
import ManageOrders from "../pages/admin/ManageOrders"
import AnalyzePlantsAdmin from "../pages/admin/AnalyzePlantsAdmin"

/* PUBLIC PAGES */
import HomePage from "../pages/HomePage"
import Login from "../pages/Login"
import Register from "../pages/Register"
import LoginAdmin from "../pages/LoginAdmin"
import NotFound from "../pages/NotFound"


function AppRoutes() {
  return (

    <Routes>

      {/* PUBLIC */}
      <Route path="/" element={
        <PublicRoute>
          <HomePage />
        </PublicRoute>
      } />

      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />

      <Route path="/register" element={
        <PublicRoute>
          <Register />
        </PublicRoute>
      } />

      <Route path="/login-admin" element={
        <PublicRoute>
          <LoginAdmin />
        </PublicRoute>
      } />

      {/* CUSTOMER */}
      <Route path="/customer/shop" element={
        <ProtectedRoute roleRequired="user">
          <CustomerShop />
        </ProtectedRoute>
      } />

      <Route path="/customer/cart" element={
        <ProtectedRoute roleRequired="user">
          <CustomerCart />
        </ProtectedRoute>
      } />

      <Route path="/customer/analyze" element={
        <ProtectedRoute roleRequired="user">
          <AnalyzePlants />
        </ProtectedRoute>
      } />

      <Route path="/customer/dashboard" element={
        <ProtectedRoute roleRequired="user">
          <CustomerDashboard />
        </ProtectedRoute>
      } />

      <Route path="/customer/orders" element={
        <ProtectedRoute roleRequired="user">
          <OrderHistory />
        </ProtectedRoute>
      } />

      <Route path="/customer/profile" element={
        <ProtectedRoute roleRequired="user">
          <CustomerProfile />
        </ProtectedRoute>
      } />

      {/* ADMIN */}
      <Route path="/admin/users" element={
        <ProtectedRoute roleRequired="admin">
          <ViewUsers />
        </ProtectedRoute>
      } />

      <Route path="/admin/logs" element={
        <ProtectedRoute roleRequired="admin">
          <CheckEventLog />
        </ProtectedRoute>
      } />

      <Route path="/admin/report" element={
        <ProtectedRoute roleRequired="admin">
          <GenerateReport />
        </ProtectedRoute>
      } />

      <Route path="/admin/dashboard" element={
        <ProtectedRoute roleRequired="admin">
          <AdminDashboard />
        </ProtectedRoute>
      } />

      <Route path="/admin/manage-plants" element={
        <ProtectedRoute roleRequired="admin">
          <ManagePlants />
        </ProtectedRoute>
      } />

      <Route path="/admin/manage-orders" element={
        <ProtectedRoute roleRequired="admin">
          <ManageOrders />
        </ProtectedRoute>
      } />

      <Route path="/admin/plant-analysis" element={
        <ProtectedRoute roleRequired="admin">
          <AnalyzePlantsAdmin />
        </ProtectedRoute>
      } />

      <Route path="*" element={<NotFound />} />

    </Routes>

  )
}

export default AppRoutes