import React, { useState } from 'react'
import { smsAPI } from '../services/api'

const SendSMS = () => {
  const [formData, setFormData] = useState({
    recipientPhone: '',
    recipientEmail: '',
    message: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [encryptionKey, setEncryptionKey] = useState('')
  const [loading, setLoading] = useState(false)

  const generateRandomBase64Key = () => {
    const bytes = new Uint8Array(32)
    crypto.getRandomValues(bytes)
    let binary = ''
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    return btoa(binary)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setError('')
    setSuccess('')
    setEncryptionKey('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setEncryptionKey('')
    setLoading(true)

    if (!formData.message) {
      setError('Please enter a message to send.')
      setLoading(false)
      return
    }

    // Clean phone number
    let recipientPhone = formData.recipientPhone.replace(/[\s\-\(\)]/g, '')
    if (recipientPhone && !recipientPhone.startsWith('+')) {
      recipientPhone = '+91' + recipientPhone
    }

    // Generate encryption key
    const encryptionKey = generateRandomBase64Key()

    try {
      await smsAPI.send({
        recipientPhone: recipientPhone,
        recipientEmail: formData.recipientEmail || null,
        message: formData.message,
        key: encryptionKey,
        keyDisplay: encryptionKey
      })

      setSuccess('Message sent successfully!')
      setEncryptionKey(encryptionKey)
      setFormData({ recipientPhone: '', recipientEmail: '', message: '' })
    } catch (err) {
      setError(err.response?.data || err.message || 'Failed to send message.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container">
      <div className="card form-card">
        <h2 className="m-0">Send Encrypted SMS</h2>
        <p className="desc">Compose a message and deliver it securely.</p>
        <form className="form" onSubmit={handleSubmit}>
          <label className="label" htmlFor="recipientPhone">
            Recipient Phone
          </label>
          <input
            className="input"
            type="tel"
            id="recipientPhone"
            name="recipientPhone"
            value={formData.recipientPhone}
            onChange={handleChange}
            placeholder="+91 9999999999"
          />
          <label className="label" htmlFor="recipientEmail">
            Recipient Email
          </label>
          <input
            className="input"
            type="email"
            id="recipientEmail"
            name="recipientEmail"
            value={formData.recipientEmail}
            onChange={handleChange}
            placeholder="recipient@example.com"
          />
          <label className="label" htmlFor="message">
            Message
          </label>
          <textarea
            className="input"
            id="message"
            name="message"
            rows="5"
            value={formData.message}
            onChange={handleChange}
            placeholder="Type your message..."
            required
          />
          <div className="flex gap-10 mt-10">
            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Securely'}
            </button>
          </div>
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
          {success && (
            <div
              style={{
                display: 'block',
                marginTop: '10px',
                backgroundColor: 'rgba(38, 230, 164, 0.1)',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid var(--accent)'
              }}
            >
              <div style={{ color: 'var(--accent)', fontWeight: 600, marginBottom: '12px', fontSize: '16px' }}>
                {success}
              </div>
              <div style={{ color: 'var(--text)', marginBottom: '8px' }}>
                <strong>Encryption Key:</strong>
              </div>
              <div
                style={{
                  fontFamily: 'monospace',
                  fontSize: '0.9em',
                  color: 'var(--text)',
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  padding: '10px',
                  borderRadius: '4px',
                  marginBottom: '12px',
                  wordBreak: 'break-all',
                  border: '1px solid var(--border)'
                }}
              >
                {encryptionKey}
              </div>
              <div style={{ color: 'var(--muted)', fontSize: '0.9em', marginBottom: '12px' }}>
                Share this key with the receiver to decrypt the message.
              </div>
              <button
                className="btn"
                type="button"
                onClick={() => {
                  setSuccess('')
                  setEncryptionKey('')
                }}
                style={{ marginTop: '8px' }}
              >
                OK
              </button>
            </div>
          )}
          <p className="help">Encryption and delivery handled automatically using AES‑256.</p>
        </form>
      </div>

      <section className="section">
        <h2>Tips</h2>
        <div className="grid-3">
          <div className="feature">
            <h3>Carrier‑Agnostic</h3>
            <p>Works globally across supported carriers.</p>
          </div>
          <div className="feature">
            <h3>Status Updates</h3>
            <p>Track delivery and read receipts in real time.</p>
          </div>
          <div className="feature">
            <h3>Key Rotation</h3>
            <p>Rotate keys regularly for stronger security.</p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default SendSMS

