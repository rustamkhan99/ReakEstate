import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout/Layout'

// Pages
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import Dashboard from './pages/Dashboard/Dashboard'
import ProjectList from './pages/Projects/ProjectList'
import ProjectCreate from './pages/Projects/ProjectCreate'
import ProjectDetail from './pages/Projects/ProjectDetail'
import CustomerList from './pages/Customers/CustomerList'
import CustomerForm from './pages/Customers/CustomerForm'
import BookingList from './pages/Sales/BookingList'
import BookingForm from './pages/Sales/BookingForm'
import BookingDetail from './pages/Sales/BookingDetail'
import PaymentForm from './pages/Payments/PaymentForm'
import PaymentHistory from './pages/Payments/PaymentHistory'
import Reports from './pages/Reports/Reports'
import CompanyProfile from './pages/Settings/CompanyProfile'
import UserManagement from './pages/Settings/UserManagement'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { user } = useAuth()
  return user ? <Navigate to="/dashboard" replace /> : children
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Private */}
      <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
      <Route path="/dashboard" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />

      <Route path="/projects"        element={<PrivateRoute><Layout><ProjectList /></Layout></PrivateRoute>} />
      <Route path="/projects/new"    element={<PrivateRoute><Layout><ProjectCreate /></Layout></PrivateRoute>} />
      <Route path="/projects/:id"    element={<PrivateRoute><Layout><ProjectDetail /></Layout></PrivateRoute>} />

      <Route path="/customers"       element={<PrivateRoute><Layout><CustomerList /></Layout></PrivateRoute>} />
      <Route path="/customers/new"   element={<PrivateRoute><Layout><CustomerForm /></Layout></PrivateRoute>} />
      <Route path="/customers/:id"   element={<PrivateRoute><Layout><CustomerForm /></Layout></PrivateRoute>} />

      <Route path="/bookings"        element={<PrivateRoute><Layout><BookingList /></Layout></PrivateRoute>} />
      <Route path="/bookings/new"    element={<PrivateRoute><Layout><BookingForm /></Layout></PrivateRoute>} />
      <Route path="/bookings/:id"    element={<PrivateRoute><Layout><BookingDetail /></Layout></PrivateRoute>} />

      <Route path="/payments"        element={<PrivateRoute><Layout><PaymentHistory /></Layout></PrivateRoute>} />
      <Route path="/payments/new"    element={<PrivateRoute><Layout><PaymentForm /></Layout></PrivateRoute>} />

      <Route path="/reports"         element={<PrivateRoute><Layout><Reports /></Layout></PrivateRoute>} />
      <Route path="/reports/:tab"    element={<PrivateRoute><Layout><Reports /></Layout></PrivateRoute>} />

      <Route path="/settings/company" element={<PrivateRoute><Layout><CompanyProfile /></Layout></PrivateRoute>} />
      <Route path="/settings/users"   element={<PrivateRoute><Layout><UserManagement /></Layout></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { borderRadius: '12px', fontSize: '14px', fontWeight: '500' },
            success: { style: { background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' } },
            error:   { style: { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  )
}
