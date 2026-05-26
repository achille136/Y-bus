import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import FleetManager from './pages/YbusManager.jsx'
import Reservation from './pages/Reservation.jsx'
import Reports from './pages/Reports.jsx'

function RequireAdmin({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="p-6 text-sm text-slate-600">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.userRole !== 'Admin') {
    return <Navigate to="/booking" replace />
  }

  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Reservation />} />
        <Route path="/booking" element={<Reservation />} />
        <Route
          path="/manager"
          element={
            <RequireAdmin>
              <FleetManager />
            </RequireAdmin>
          }
        />
        <Route
          path="/reports"
          element={
            <RequireAdmin>
              <Reports />
            </RequireAdmin>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
