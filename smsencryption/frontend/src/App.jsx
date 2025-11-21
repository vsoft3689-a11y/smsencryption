import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ReceiverLogin from './pages/ReceiverLogin'
import ReceiverRegister from './pages/ReceiverRegister'
import Dashboard from './pages/Dashboard'
import SendSMS from './pages/SendSMS'
import Encryption from './pages/Encryption'
import Decrypt from './pages/Decrypt'
import AdminDashboard from './pages/AdminDashboard'
import About from './pages/About'

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />
  }

  return children
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/" replace />} />
      <Route path="/receiver-login" element={!user ? <ReceiverLogin /> : <Navigate to="/" replace />} />
      <Route path="/receiver-register" element={!user ? <ReceiverRegister /> : <Navigate to="/" replace />} />
      
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/send-sms"
        element={
          <ProtectedRoute>
            <SendSMS />
          </ProtectedRoute>
        }
      />
      <Route
        path="/encryption"
        element={
          <ProtectedRoute>
            <Encryption />
          </ProtectedRoute>
        }
      />
      <Route
        path="/decrypt"
        element={
          <ProtectedRoute>
            <Decrypt />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <main>
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App

