import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { smsAPI, reportAPI } from '../services/api'

const Decrypt = () => {
  const [searchParams] = useSearchParams()
  const view = searchParams.get('view')
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [selectedMessageId, setSelectedMessageId] = useState('')
  const [key, setKey] = useState('')
  const [decryptedText, setDecryptedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadReceivedMessages()
    const interval = setInterval(loadReceivedMessages, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    // Auto-fill key when message is selected
    if (selectedMessageId) {
      const message = messages.find((m) => m.id === parseInt(selectedMessageId))
      if (message && message.encryptionKeyDisplay && message.encryptionKeyDisplay !== 'N/A') {
        setKey(message.encryptionKeyDisplay)
      }
    }
  }, [selectedMessageId, messages])

  const loadReceivedMessages = async () => {
    try {
      const response = await smsAPI.getReceivedMessages()
      setMessages(response.data || [])
    } catch (err) {
      console.error('Error loading received messages:', err)
    }
  }

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'N/A'
      return date.toLocaleString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    } catch (e) {
      return dateString || 'N/A'
    }
  }

  const handleDecrypt = async (e) => {
    e.preventDefault()
    setError('')
    setDecryptedText('')

    if (!selectedMessageId) {
      setError('Please select a message from the dropdown')
      return
    }

    if (!key) {
      setError('Please enter the encryption key')
      return
    }

    setLoading(true)
    try {
      const response = await smsAPI.decryptMessage(selectedMessageId, key)
      setDecryptedText(response.data.plaintext || response.data.decryptedText || '')
    } catch (err) {
      setError(err.response?.data || err.message || 'Failed to decrypt. Invalid key or message.')
    } finally {
      setLoading(false)
    }
  }

  const showDecryptForm = view !== 'received'
  const showReceivedTable = view !== 'decrypt'

  return (
    <main className="container">
      {showDecryptForm && (
        <div className="card form-card" style={{ maxWidth: '100%', width: '100%' }}>
          <h2 className="m-0">Decrypt Message</h2>
          <p className="desc">Provide the encryption key to decrypt messages from the received messages table below.</p>
          <form className="form" onSubmit={handleDecrypt} style={{ width: '100%', boxSizing: 'border-box' }}>
            <div style={{ width: '100%', boxSizing: 'border-box' }}>
              <label className="label" htmlFor="decMessageSelect">
                Select Message
              </label>
              <select
                className="input"
                id="decMessageSelect"
                value={selectedMessageId}
                onChange={(e) => setSelectedMessageId(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', fontSize: '1em', padding: '12px 14px', background: '#0f1729', border: '2px solid #334155', color: '#cbd5e1' }}
              >
                <option value="" disabled style={{ color: '#64748b', fontStyle: 'italic' }}>
                  -- Please select a message from received messages below --
                </option>
                {messages.map((msg) => (
                  <option key={msg.id} value={msg.id}>
                    Received message from {msg.senderName || msg.senderEmail || 'Unknown'} to {msg.recipientPhone} - {formatDate(msg.createdAt)}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ width: '100%', boxSizing: 'border-box' }}>
              <label className="label" htmlFor="decKey">
                Encryption Key
              </label>
              <div className="flex gap-10" style={{ alignItems: 'flex-end', width: '100%', boxSizing: 'border-box' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <input
                    className="input"
                    type="text"
                    id="decKey"
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    placeholder="Paste key provided by sender"
                    style={{ width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
                <button className="btn" type="submit" disabled={loading} style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {loading ? 'Decrypting...' : 'Decrypt Message'}
                </button>
              </div>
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
            <p className="help" style={{ marginTop: '5px' }}>
              Select a message above and enter or paste the encryption key, then click Decrypt.
            </p>
            <div style={{ width: '100%', boxSizing: 'border-box' }}>
              <label className="label" htmlFor="plainOut">
                Plaintext
              </label>
              <textarea
                className="input"
                id="plainOut"
                value={decryptedText}
                readOnly
                rows="5"
                placeholder="Decrypted message will appear here after selecting a message and entering the key"
                style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical' }}
              />
            </div>
          </form>
        </div>
      )}

      {showReceivedTable && (
        <div className="section">
          <h2>Received Messages</h2>
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Encryption Key</th>
                  <th>Action</th>
                  <th>Plaintext</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {messages.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                      No received messages found.
                    </td>
                  </tr>
                ) : (
                  messages.slice(0, 20).map((msg) => (
                    <MessageRow
                      key={msg.id}
                      message={msg}
                      formatDate={formatDate}
                      onDecrypt={async (msgId, key) => {
                        try {
                          const response = await smsAPI.decryptMessage(msgId, key)
                          return response.data.plaintext || response.data.decryptedText || ''
                        } catch (err) {
                          throw new Error(err.response?.data || err.message || 'Failed to decrypt')
                        }
                      }}
                      onReport={async (senderId, senderName, senderEmail) => {
                        const reason = prompt(`Enter reason for reporting ${senderName || senderEmail || 'this user'}:`)
                        if (!reason || !reason.trim()) {
                          return
                        }
                        try {
                          await reportAPI.createReport({
                            reportedUserId: senderId,
                            reason: reason.trim()
                          })
                          alert('User reported successfully. Admin will review your report.')
                        } catch (err) {
                          alert(err.response?.data || err.message || 'Failed to report user')
                        }
                      }}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  )
}

const MessageRow = ({ message, formatDate, onDecrypt, onReport }) => {
  const [decryptedText, setDecryptedText] = useState('')
  const [decrypting, setDecrypting] = useState(false)
  const encryptionKey = message.encryptionKeyDisplay || 'N/A'

  const handleDecrypt = async () => {
    if (!encryptionKey || encryptionKey === 'N/A') {
      alert('Please ensure the encryption key is available to decrypt this message')
      return
    }

    setDecrypting(true)
    try {
      const text = await onDecrypt(message.id, encryptionKey)
      setDecryptedText(text)
    } catch (err) {
      alert('Failed to decrypt: ' + err.message)
    } finally {
      setDecrypting(false)
    }
  }

  return (
    <tr>
      <td style={{ color: '#94a3b8', fontSize: '0.9em', fontWeight: 500 }}>{formatDate(message.createdAt)}</td>
      <td style={{ fontWeight: 600, color: '#cbd5e1' }}>
        <span style={{ display: 'block' }}>{message.senderName || message.senderEmail || 'Unknown Sender'}</span>
        {message.senderEmail && <span style={{ fontSize: '0.85em', color: '#64748b', fontWeight: 'normal' }}>{message.senderEmail}</span>}
      </td>
      <td style={{ color: '#60d9ff', fontFamily: 'monospace', fontWeight: 500 }}>{message.recipientPhone || 'N/A'}</td>
      <td>
        <input
          className="input"
          type="text"
          value={encryptionKey}
          readOnly
          style={{
            fontFamily: 'monospace',
            fontSize: '0.9em',
            cursor: 'text',
            marginBottom: '5px',
            background: '#1e3a5f',
            border: '2px solid #4f8cff',
            color: '#60d9ff',
            fontWeight: 500,
            letterSpacing: '0.5px'
          }}
          title="Click to select and copy"
        />
      </td>
      <td>
        <button
          className="btn"
          onClick={handleDecrypt}
          disabled={decrypting}
          style={{ background: '#4f8cff', border: 'none', color: 'white', fontWeight: 600 }}
        >
          {decrypting ? 'Decrypting...' : 'Decrypt'}
        </button>
      </td>
      <td>
        <textarea
          className="input"
          rows="2"
          value={decryptedText}
          readOnly
          style={{ background: '#0f1729', border: '1px solid #334155', color: '#eaf2ff' }}
        />
      </td>
      <td>
        {message.senderId && (
          <button
            className="btn btn-sm warning"
            onClick={() => onReport(message.senderId, message.senderName, message.senderEmail)}
            style={{ fontSize: '0.85em', padding: '4px 8px' }}
          >
            Report
          </button>
        )}
      </td>
    </tr>
  )
}

export default Decrypt

