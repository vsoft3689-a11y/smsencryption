import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'

const ReceiverRegister = () => {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!phone || !password || !confirmPassword) {
      setError('Please fill in all fields')
      setLoading(false)
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      setLoading(false)
      return
    }

    // Clean phone number
    let cleanPhone = phone.replace(/[\s\-\(\)]/g, '')
    if (!cleanPhone.startsWith('+')) {
      cleanPhone = '+91' + cleanPhone
    }
    const sanitizedPhone = cleanPhone.replace(/[^0-9]/g, '').substring(0, 15)
    const email = `receiver_${sanitizedPhone}@receiver.local`

    try {
      const response = await authAPI.register({
        firstName: 'Receiver',
        lastName: 'User',
        email: email,
        phone: cleanPhone,
        password: password,
        accountType: 'RECEIVER'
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
      setError(err.response?.data || err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container">
      <div className="card form-card">
        <h2 className="m-0">Receiver Registration</h2>
        <p className="desc">Create a receiver account to receive and decrypt messages</p>

        <form className="form" onSubmit={handleSubmit}>
          <label className="label" htmlFor="phone">
            Phone Number <span style={{ color: 'var(--danger)' }}>*</span>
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
            Password <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input
            className="input"
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            minLength="6"
            required
          />
          <label className="label" htmlFor="confirmPassword">
            Confirm Password <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input
            className="input"
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            minLength="6"
            required
          />
          <button className="btn mt-10" type="submit" disabled={loading}>
            {loading ? '⏳ Registering...' : 'Create Receiver Account'}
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
            Already have an account? <a href="/receiver-login">Login here</a>.
          </p>
        </form>
      </div>
    </main>
  )
}

export default ReceiverRegister

