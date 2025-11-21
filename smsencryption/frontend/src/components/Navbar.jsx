import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isReceiver = user?.role === 'RECEIVER' || (user?.email && user.email.includes('@receiver.local'))
  const isSender = user?.role === 'SENDER'
  const isAdmin = user?.role === 'ADMIN'

  return (
    <nav className="navbar">
      <div className="container nav-wrap">
        <Link to="/" className="brand">
          <div className="logo"></div>
          <span>SMS Encryption</span>
        </Link>
        <div className="nav-links">
          {!user ? (
            <>
              <Link to="/" data-nav>Home</Link>
              <Link to="/login" data-nav data-login>Login</Link>
              <Link to="/register" data-nav data-register>Register</Link>
              <Link to="/about" data-nav>About Us</Link>
            </>
          ) : (
            <>
              {isAdmin ? (
                <>
                  <Link to="/admin" data-nav>Dashboard</Link>
                </>
              ) : isReceiver ? (
                <>
                  <Link to="/dashboard" data-nav>Dashboard</Link>
                  <Link to="/decrypt?view=received" data-nav>Received SMS</Link>
                  <Link to="/decrypt?view=decrypt" data-nav>Decrypted</Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" data-nav>Dashboard</Link>
                  <Link to="/send-sms" data-nav>Send SMS</Link>
                  <Link to="/encryption" data-nav>Encryption</Link>
                </>
              )}
              <button className="btn ghost" onClick={handleLogout} data-logout>
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar

