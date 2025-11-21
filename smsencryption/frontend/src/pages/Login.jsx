import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'

const Login = () => {
  const [selectedRole, setSelectedRole] = useState('SENDER')
  const [loginInput, setLoginInput] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!loginInput || !password) {
      setError(`Please enter both ${selectedRole === 'ADMIN' ? 'username' : 'email'} and password.`)
      setLoading(false)
      return
    }

    if (selectedRole !== 'ADMIN') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(loginInput)) {
        setError('Please enter a valid email address.')
        setLoading(false)
        return
      }
    }

    try {
      const response = await authAPI.login({
        email: loginInput,
        password: password
      })

      const result = response.data
      const userData = {
        id: result.id,
        firstName: result.firstName,
        lastName: result.lastName,
        email: result.email,
        phone: result.phone,
        role: result.role || 'SENDER'
      }

      login(userData, result.token)

      // Redirect based on role
      if (userData.role === 'ADMIN') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data || err.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container">
      <div className="card form-card">
        <h2 className="m-0">Login</h2>
        <p className="desc">Select your role and sign in to continue</p>

        <div style={{ marginBottom: '24px' }}>
          <label className="label">
            Select Role <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            {['SENDER', 'RECEIVER', 'ADMIN'].map((role) => (
              <label
                key={role}
                className="role-option"
                style={{
                  padding: '16px',
                  border: `2px solid ${selectedRole === role ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: '12px',
                  background: selectedRole === role ? 'rgba(79, 140, 255, 0.15)' : '#0f1729',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'center'
                }}
                onClick={() => setSelectedRole(role)}
              >
                <input
                  type="radio"
                  name="loginRole"
                  value={role}
                  checked={selectedRole === role}
                  onChange={() => setSelectedRole(role)}
                  style={{ display: 'none' }}
                />
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                  {role === 'SENDER' ? '📤' : role === 'RECEIVER' ? '📥' : '👑'}
                </div>
                <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                  {role === 'SENDER' ? 'Sender' : role === 'RECEIVER' ? 'Receiver' : 'Admin'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  {role === 'SENDER'
                    ? 'Send encrypted SMS'
                    : role === 'RECEIVER'
                    ? 'Receive & decrypt'
                    : 'Manage system'}
                </div>
              </label>
            ))}
          </div>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="label" htmlFor="loginInput">
            {selectedRole === 'ADMIN' ? 'Username' : 'Email'}
          </label>
          <input
            className="input"
            type={selectedRole === 'ADMIN' ? 'text' : 'email'}
            id="loginInput"
            value={loginInput}
            onChange={(e) => setLoginInput(e.target.value)}
            placeholder={selectedRole === 'ADMIN' ? 'admin' : 'you@example.com'}
            autoComplete="username"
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
            autoComplete="current-password"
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
            No account? <a href="/register">Create one</a>.
          </p>
        </form>
      </div>
    </main>
  )
}

export default Login

