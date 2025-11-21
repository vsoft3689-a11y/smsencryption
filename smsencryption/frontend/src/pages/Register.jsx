import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    accountType: 'SENDER'
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Validation
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.password) {
      setError('Please fill in all required fields.')
      setLoading(false)
      return
    }

    if (!formData.accountType || (formData.accountType !== 'SENDER' && formData.accountType !== 'RECEIVER')) {
      setError('Please select an account type (Sender or Receiver).')
      setLoading(false)
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      setLoading(false)
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address.')
      setLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      setLoading(false)
      return
    }

    // Clean phone number
    let cleanPhone = formData.phone.replace(/[\s\-\(\)]/g, '')
    if (!cleanPhone.startsWith('+')) {
      cleanPhone = '+91' + cleanPhone
    }

    try {
      const response = await authAPI.register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: cleanPhone,
        password: formData.password,
        accountType: formData.accountType
      })

      const result = response.data
      const userData = {
        id: result.id,
        firstName: result.firstName,
        lastName: result.lastName,
        email: result.email,
        phone: result.phone,
        role: result.role || formData.accountType
      }

      login(userData, result.token)

      // Generate default key for SENDER
      if (formData.accountType === 'SENDER' && result.token) {
        try {
          // This will be handled by the backend automatically or can be done here
        } catch (keyErr) {
          console.warn('Failed to generate default key:', keyErr)
        }
      }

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
        <h2 className="m-0">Create Your Account</h2>
        <p className="desc">Choose your account type and start securing your messages</p>

        <form className="form" onSubmit={handleSubmit}>
          <label className="label">
            Account Type <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <div className="account-type-selector">
            {['SENDER', 'RECEIVER'].map((type) => (
              <label
                key={type}
                className="account-type-option"
                style={{
                  borderColor: formData.accountType === type ? 'var(--primary)' : 'var(--border)',
                  background:
                    formData.accountType === type
                      ? 'linear-gradient(135deg, rgba(79, 140, 255, 0.2), rgba(38, 230, 164, 0.1))'
                      : '#0f1729'
                }}
                onClick={() => setFormData({ ...formData, accountType: type })}
              >
                <input
                  type="radio"
                  name="accountType"
                  value={type}
                  checked={formData.accountType === type}
                  onChange={() => setFormData({ ...formData, accountType: type })}
                  required
                />
                <div className="icon">{type === 'SENDER' ? '📤' : '📥'}</div>
                <h3>{type === 'SENDER' ? 'Sender' : 'Receiver'}</h3>
                <p>{type === 'SENDER' ? 'Send encrypted SMS messages' : 'Receive and decrypt messages'}</p>
              </label>
            ))}
          </div>

          <div className="row form-field">
            <div>
              <label className="label" htmlFor="firstName">
                First Name <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                className="input"
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="John"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="lastName">
                Last Name <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                className="input"
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Doe"
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label className="label" htmlFor="email">
              Email Address <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              className="input"
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-field">
            <label className="label" htmlFor="phone">
              Phone Number <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              className="input"
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 9999999999"
              required
            />
          </div>

          <div className="form-field">
            <label className="label" htmlFor="password">
              Password <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              className="input"
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              minLength="6"
              required
            />
          </div>

          <div className="form-field">
            <label className="label" htmlFor="confirmPassword">
              Confirm Password <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              className="input"
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              minLength="6"
              required
            />
          </div>

          <button className="btn mt-10" type="submit" disabled={loading}>
            {loading ? '⏳ Registering...' : 'Create Account'}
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
            Already have an account? <a href="/login">Login here</a>.
          </p>
        </form>
      </div>
    </main>
  )
}

export default Register

