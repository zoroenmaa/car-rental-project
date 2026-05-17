import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Components
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

// Pages
import Home from './pages/Home'
import VehicleDetail from './pages/VehicleDetail'
import MyBookings from './pages/MyBookings'
import Invoice from './pages/Invoice'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminVehicles from './pages/admin/AdminVehicles'
import AdminBookings from './pages/admin/AdminBookings'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/vehicle/:id" element={<VehicleDetail />} />
          
          <Route element={<ProtectedRoute />}>
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/invoice/:bookingId" element={<Invoice />} />
          </Route>

          <Route element={<ProtectedRoute requireAdmin={true} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/vehicles" element={<AdminVehicles />} />
            <Route path="/admin/bookings" element={<AdminBookings />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
