import React, { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Home = () => {
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
    }
  }, [user, navigate])

  if (user) {
    return <div className="loading">Redirecting...</div>
  }

  return (
    <>
      <header className="hero container">
        <div className="hero-content">
          <h1 className="m-0">Secure Your SMS Messages with Military-Grade Encryption</h1>
          <p className="lead">
            Protect your sensitive communications with AES-256 encryption. Bank-level security for your text messages.
          </p>
          <div className="cta">
            <Link className="btn" to="/register">Get Started</Link>
            <Link className="btn secondary" to="/about">Learn More</Link>
          </div>
        </div>
      </header>

      <section className="container section">
        <h2>Why Choose SMS Encryption?</h2>
        <p className="desc">Advanced security features for your peace of mind</p>
        <div className="grid-3">
          <div className="feature">
            <h3>🔒 AES-256 Encryption</h3>
            <p>
              Military-grade encryption ensures your messages are protected with the same standard used by banks and
              governments.
            </p>
          </div>
          <div className="feature">
            <h3>🌍 Universal Compatibility</h3>
            <p>Works with all mobile carriers worldwide. Send encrypted messages to any phone number, anywhere.</p>
          </div>
          <div className="feature">
            <h3>👤 User-Friendly</h3>
            <p>
              Simple, intuitive interface with powerful features. No technical knowledge required to secure your
              messages.
            </p>
          </div>
          <div className="feature">
            <h3>📊 Message History</h3>
            <p>Track all your encrypted and decrypted messages with comprehensive history and status tracking.</p>
          </div>
          <div className="feature">
            <h3>🔑 Key Management</h3>
            <p>Generate, manage, and rotate encryption keys with our secure key management system.</p>
          </div>
          <div className="feature">
            <h3>⚡ Real-Time Delivery</h3>
            <p>Instant delivery with real-time status updates. Know when your messages are sent and received.</p>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2>How It Works</h2>
        <p className="desc">Simple steps to secure messaging</p>
        <div className="grid-4 grid-2">
          <div className="step">
            <div className="num">1</div>
            <h3>Create Account</h3>
            <p>Register with your email and create a secure account. Quick and easy setup process.</p>
          </div>
          <div className="step">
            <div className="num">2</div>
            <h3>Generate Keys</h3>
            <p>Create AES-256 encryption keys for secure message transmission. Keys are securely stored.</p>
          </div>
          <div className="step">
            <div className="num">3</div>
            <h3>Send Messages</h3>
            <p>
              Compose and send encrypted SMS messages to any phone number. Messages are encrypted before sending.
            </p>
          </div>
          <div className="step">
            <div className="num">4</div>
            <h3>Decrypt & Read</h3>
            <p>Recipients use their private key to decrypt and read messages securely.</p>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2>Security Features</h2>
        <p className="desc">Bank-level security for SMS encryption</p>
        <div className="grid-3">
          <div className="feature">
            <h3>🛡️ AES-256 Standard</h3>
            <p>Meets modern cryptographic best practices. Industry-standard encryption algorithm.</p>
          </div>
          <div className="feature">
            <h3>🔐 End-to-End Protection</h3>
            <p>Only sender and recipient can read messages. No third-party access to your communications.</p>
          </div>
          <div className="feature">
            <h3>🔑 Secure Key Generation</h3>
            <p>Strong key generation using cryptographically secure random number generators.</p>
          </div>
          <div className="feature">
            <h3>🌐 HTTPS Transport</h3>
            <p>Encrypted transport for all communications. Your data is protected in transit.</p>
          </div>
          <div className="feature">
            <h3>⏱️ Session Management</h3>
            <p>Auto-logout for idle sessions. JWT-based authentication for secure access.</p>
          </div>
          <div className="feature">
            <h3>📝 Auditability</h3>
            <p>Comprehensive history and status tracking. Monitor all your encrypted communications.</p>
          </div>
        </div>
      </section>
    </>
  )
}

export default Home

