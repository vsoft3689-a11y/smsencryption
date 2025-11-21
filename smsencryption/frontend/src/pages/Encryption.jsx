import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { encryptionAPI, smsAPI } from '../services/api'

const Encryption = () => {
  const { user } = useAuth()
  const [plaintext, setPlaintext] = useState('')
  const [key, setKey] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [modalPhone, setModalPhone] = useState('')
  const [modalError, setModalError] = useState('')
  const [loading, setLoading] = useState(false)
  const autoEncryptTimeoutRef = useRef(null)
  const currentKeyRef = useRef(null)

  const isReceiver = user?.role === 'RECEIVER' || (user?.email && user.email.includes('@receiver.local'))

  const generateRandomBase64Key = () => {
    const bytes = new Uint8Array(32)
    crypto.getRandomValues(bytes)
    let binary = ''
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    return btoa(binary)
  }

  const deriveBase64KeyFromPassphrase = async (passphrase) => {
    const enc = new TextEncoder()
    const data = enc.encode(passphrase)
    if (window.crypto?.subtle) {
      const digest = await crypto.subtle.digest('SHA-256', data)
      const bytes = new Uint8Array(digest)
      let binary = ''
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i])
      }
      return btoa(binary)
    }
    // Fallback
    return btoa(passphrase)
  }

  const prepareKey = async (inputKey) => {
    if (!inputKey || inputKey.trim().length === 0) {
      return null
    }

    const trimmed = inputKey.trim()
    const base64Pattern = /^[A-Za-z0-9+/]+={0,2}$/
    const isBase64 = base64Pattern.test(trimmed) && trimmed.length >= 32

    if (isBase64) {
      return trimmed
    }

    try {
      return await deriveBase64KeyFromPassphrase(trimmed)
    } catch (err) {
      console.error('Failed to derive key:', err)
      return null
    }
  }

  const autoEncrypt = async (text, providedKey = null) => {
    if (!text || text.trim().length === 0) {
      currentKeyRef.current = null
      return
    }

    let keyToUse = providedKey
    if (!keyToUse) {
      if (key) {
        keyToUse = await prepareKey(key)
        if (!keyToUse) {
          return
        }
      } else {
        keyToUse = currentKeyRef.current || generateRandomBase64Key()
        if (!key) {
          setKey(keyToUse)
        }
      }
    }

    currentKeyRef.current = keyToUse

    try {
      await encryptionAPI.encrypt({
        plaintext: text.trim(),
        key: keyToUse
      })
    } catch (err) {
      console.error('Auto-encrypt failed:', err)
    }
  }

  useEffect(() => {
    if (autoEncryptTimeoutRef.current) {
      clearTimeout(autoEncryptTimeoutRef.current)
    }

    if (plaintext) {
      autoEncryptTimeoutRef.current = setTimeout(() => {
        autoEncrypt(plaintext)
      }, 500)
    } else {
      if (key) {
        setKey('')
      }
      currentKeyRef.current = null
    }

    return () => {
      if (autoEncryptTimeoutRef.current) {
        clearTimeout(autoEncryptTimeoutRef.current)
      }
    }
  }, [plaintext])

  useEffect(() => {
    if (key && plaintext) {
      const timeout = setTimeout(() => {
        autoEncrypt(plaintext, null)
      }, 500)
      return () => clearTimeout(timeout)
    }
  }, [key])

  const handleCreateRandomKey = () => {
    const randomKey = generateRandomBase64Key()
    setKey(randomKey)
    currentKeyRef.current = randomKey
    if (plaintext) {
      autoEncrypt(plaintext, randomKey)
    }
  }

  const handleSendSMS = () => {
    if (!plaintext) {
      alert('Please enter a message to send.')
      return
    }
    setShowModal(true)
    setModalError('')
  }

  const handleModalSend = async () => {
    if (!modalPhone) {
      setModalError('Please enter a receiver phone number.')
      return
    }

    let cleanedPhone = modalPhone.replace(/[\s\-\(\)]/g, '')
    if (!cleanedPhone.startsWith('+')) {
      cleanedPhone = '+91' + cleanedPhone
    }

    let finalKey = currentKeyRef.current
    if (!finalKey) {
      if (key) {
        finalKey = await prepareKey(key)
        if (!finalKey) {
          setModalError('Invalid key format.')
          return
        }
      } else {
        finalKey = generateRandomBase64Key()
        setKey(finalKey)
      }
    }

    setLoading(true)
    setModalError('')

    try {
      await smsAPI.send({
        recipientPhone: cleanedPhone,
        message: plaintext,
        key: finalKey,
        keyDisplay: key || finalKey
      })

      alert(
        `Message sent successfully!\n\nEncryption Key: ${key || finalKey}\n\nShare this key with the receiver to decrypt the message.`
      )
      setPlaintext('')
      setKey('')
      currentKeyRef.current = null
      setShowModal(false)
      setModalPhone('')
    } catch (err) {
      setModalError(err.response?.data || err.message || 'Failed to send message.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container">
      <div className="card form-card">
        <h2 className="m-0">Encryption Tools</h2>
        <p className="desc">Enter your message and it will be encrypted automatically.</p>
        <form className="form">
          <label className="label" htmlFor="plain">
            Plaintext
          </label>
          <textarea
            className="input"
            id="plain"
            value={plaintext}
            onChange={(e) => setPlaintext(e.target.value)}
            rows="5"
            placeholder="Write text/message to be sent as SMS..."
          />
          <div className="row">
            <div>
              <label className="label" htmlFor="outputKey">
                Encryption Key
              </label>
              <input
                className="input"
                id="outputKey"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                type="text"
                placeholder="Enter your own key (alphanumeric) or it will be generated automatically"
              />
              <p className="help" style={{ marginTop: '5px', fontSize: '0.9em' }}>
                {isReceiver
                  ? 'You can enter any alphanumeric key, or click "Create Random Key" to generate one automatically.'
                  : 'You can enter any alphanumeric key, or it will be generated automatically when you send a message.'}
              </p>
            </div>
          </div>
          <div className="flex gap-10 mt-10">
            {isReceiver && (
              <button className="btn secondary" type="button" onClick={handleCreateRandomKey}>
                Create Random Key
              </button>
            )}
            <button className="btn secondary" type="button" onClick={handleSendSMS}>
              Send as SMS
            </button>
          </div>
          <p className="help">Message is encrypted automatically when you type. Use the key to decrypt on receiver side.</p>
        </form>
      </div>

      <section className="section">
        <h2>Best Practices</h2>
        <div className="grid-3">
          <div className="feature">
            <h3>Strong Keys</h3>
            <p>Use at least 256‑bit random keys.</p>
          </div>
          <div className="feature">
            <h3>Rotate Often</h3>
            <p>Rotate keys and limit scope/usage.</p>
          </div>
          <div className="feature">
            <h3>Protect At Rest</h3>
            <p>Store keys server‑side with KMS/HSM.</p>
          </div>
        </div>
      </section>

      {/* Send SMS Modal */}
      {showModal && (
        <div
          style={{
            display: 'flex',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.8)',
            zIndex: 1000,
            alignItems: 'center',
            justifyContent: 'center',
            overflowY: 'auto',
            padding: '20px'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false)
            }
          }}
        >
          <div
            style={{
              background: '#1e293b',
              padding: '35px',
              borderRadius: '16px',
              maxWidth: '580px',
              width: '100%',
              boxShadow: '0 12px 48px rgba(0,0,0,0.6)',
              border: '2px solid #334155'
            }}
          >
            <h2 style={{ marginTop: 0, marginBottom: '25px', color: '#f8fafc', fontSize: '1.5em', borderBottom: '2px solid #4f8cff', paddingBottom: '12px' }}>
              Send Encrypted SMS
            </h2>
            <div>
              <label className="label" htmlFor="modalPhoneNumber" style={{ color: '#cbd5e1', fontWeight: 600, marginBottom: '8px', display: 'block' }}>
                Receiver Phone Number
              </label>
              <input
                className="input"
                type="tel"
                id="modalPhoneNumber"
                value={modalPhone}
                onChange={(e) => setModalPhone(e.target.value)}
                placeholder="+91 9999999999"
                required
                style={{ background: '#0f1729', border: '2px solid #475569', color: '#f8fafc', padding: '14px', fontSize: '1em', borderRadius: '8px' }}
              />

              <label className="label" htmlFor="modalEncryptionKey" style={{ marginTop: '20px', marginBottom: '8px', color: '#cbd5e1', fontWeight: 600, display: 'block' }}>
                Encryption Key
              </label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', marginBottom: '12px' }}>
                <div style={{ flex: 1 }}>
                  <input
                    className="input"
                    type="text"
                    id="modalEncryptionKey"
                    value={key || currentKeyRef.current || ''}
                    readOnly
                    style={{
                      fontFamily: "'Courier New', monospace",
                      fontSize: '0.95em',
                      background: '#1e3a5f',
                      border: '2px solid #4f8cff',
                      color: '#60d9ff',
                      padding: '14px',
                      borderRadius: '8px',
                      fontWeight: 500,
                      letterSpacing: '0.5px'
                    }}
                  />
                </div>
                <button
                  className="btn secondary"
                  type="button"
                  onClick={handleCreateRandomKey}
                  style={{ whiteSpace: 'nowrap', background: '#334155', border: '2px solid #475569', color: '#f8fafc', padding: '12px 16px', fontWeight: 600 }}
                >
                  Create Random Key
                </button>
              </div>
              <p className="help" style={{ marginTop: 0, marginBottom: '25px', fontSize: '0.9em', color: '#94a3b8', background: '#1e293b', borderLeft: '3px solid #4f8cff', padding: '10px', borderRadius: '4px' }}>
                🔐 <strong>Important:</strong> This key will be stored with the message. Share it securely with the receiver to decrypt the message.
              </p>

              <div style={{ display: 'flex', gap: '10px', marginTop: '25px' }}>
                <button
                  className="btn"
                  type="button"
                  onClick={handleModalSend}
                  disabled={loading}
                  style={{ flex: 1, background: '#4f8cff', border: 'none', color: 'white', fontWeight: 700, padding: '14px', borderRadius: '8px' }}
                >
                  {loading ? '⏳ Sending...' : '📤 Send SMS'}
                </button>
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{ background: '#475569', border: '2px solid #64748b', color: '#e2e8f0', fontWeight: 600, padding: '14px', borderRadius: '8px' }}
                >
                  Cancel
                </button>
              </div>
              {modalError && (
                <div
                  className="help"
                  style={{
                    display: 'block',
                    color: '#ef4444',
                    marginTop: '15px',
                    background: 'rgba(239, 68, 68, 0.15)',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #ef4444',
                    fontWeight: 500
                  }}
                >
                  {modalError}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default Encryption

