import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'

const ReceiverLogin = () => {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!phone || !password) {
      setError('Please enter both phone number and password.')
      setLoading(false)
      return
    }

    // Clean phone number and construct email
    let cleanPhone = phone.replace(/[\s\-\(\)]/g, '')
    if (!cleanPhone.startsWith('+')) {
      cleanPhone = '+91' + cleanPhone
    }
    const sanitizedPhone = cleanPhone.replace(/[^0-9]/g, '').substring(0, 15)
    const email = `receiver_${sanitizedPhone}@receiver.local`

    try {
      const response = await authAPI.login({
        email: email,
        password: password
      })

      const result = response.data
      const userData = {
        id: result.id,
        firstName: result.firstName,
        lastName: result.lastName,
        email: result.email,
        phone: result.phone,
        role: result.role || 'RECEIVER'
      }

      login(userData, result.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data || err.message || 'Invalid phone or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container">
      <div className="card form-card">
        <h2 className="m-0">Receiver Login</h2>
        <p className="desc">Sign in to view and decrypt your received messages</p>

        <form className="form" onSubmit={handleSubmit}>
          <label className="label" htmlFor="phone">
            Phone Number
          </label>
          <input
            className="input"
            type="tel"
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 9999999999"
            required
          />
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            className="input"
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
          <button className="btn mt-10" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
          {error && (
            <div
              className="help"
              style={{
                display: 'block',
                color: 'var(--danger)',
                marginTop: '10px',
                backgroundColor: 'rgba(255, 102, 124, 0.1)',
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid var(--danger)'
              }}
            >
              {error}
            </div>
          )}
          <p className="help">
            No account? <a href="/receiver-register">Register as Receiver</a>.
          </p>
        </form>
      </div>
    </main>
  )
}

export default ReceiverLogin

