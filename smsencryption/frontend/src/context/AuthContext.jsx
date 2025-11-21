import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for stored auth data
    const storedUser = sessionStorage.getItem('sms_user')
    const storedToken = sessionStorage.getItem('sms_token')

    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser))
        setToken(storedToken)
        api.setAuthToken(storedToken)
      } catch (error) {
        console.error('Error parsing stored user data:', error)
        clearAuth()
      }
    }
    setLoading(false)
  }, [])

  const login = (userData, authToken) => {
    setUser(userData)
    setToken(authToken)
    sessionStorage.setItem('sms_user', JSON.stringify(userData))
    sessionStorage.setItem('sms_token', authToken)
    api.setAuthToken(authToken)
  }

  const logout = () => {
    clearAuth()
  }

  const clearAuth = () => {
    setUser(null)
    setToken(null)
    sessionStorage.removeItem('sms_user')
    sessionStorage.removeItem('sms_token')
    api.setAuthToken(null)
  }

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!user && !!token
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

