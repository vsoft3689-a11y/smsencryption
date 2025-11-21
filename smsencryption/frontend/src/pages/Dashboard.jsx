import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { smsAPI } from '../services/api'

const Dashboard = () => {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  const isReceiver = user?.role === 'RECEIVER' || (user?.email && user.email.includes('@receiver.local'))
  const isSender = !isReceiver

  useEffect(() => {
    loadMessages()
    const interval = setInterval(loadMessages, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadMessages = async () => {
    try {
      let response
      if (isReceiver) {
        response = await smsAPI.getReceivedMessages()
      } else {
        response = await smsAPI.getMessages()
      }
      setMessages(response.data || [])
    } catch (err) {
      console.error('Error loading messages:', err)
    } finally {
      setLoading(false)
    }
  }

  const computeSenderStatus = (status) => {
    const s = String(status || '').toUpperCase()
    if (s === 'PENDING') return 'Sending'
    if (s === 'SENT') return 'Sent'
    if (s === 'DELIVERED' || s === 'READ') return 'Delivered'
    if (s === 'FAILED') return 'Failed'
    return ''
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



  if (loading) {
    return (
      <main className="container">
        <div className="loading">Loading messages...</div>
      </main>
    )
  }

  return (
    <main className="container">
      <header className="hero container">
        <h1 className="m-0">{isReceiver ? 'Receiver Dashboard' : 'Dashboard'}</h1>
        <p className="lead">{isReceiver ? 'View your received messages' : 'View your recent messaging activity'}</p>
        <span className="help">
          Hi, {isReceiver ? 'Receiver' : user?.firstName || user?.email || 'User'}
        </span>
      </header>

      <section className="container section">
        <h2>{isReceiver ? 'Received Messages' : 'Recent Activity'}</h2>
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Time</th>
                {isSender && <th>Sender</th>}
                {isSender && <th>Receiver</th>}
                {isReceiver && <th>From</th>}
                {isSender && <th>Sender Status</th>}
                <th>Encryption Key</th>
              </tr>
            </thead>
            <tbody>
              {messages.length === 0 ? (
                <tr>
                  <td colSpan={isReceiver ? 3 : 5} style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                    No {isReceiver ? 'received' : ''} messages found.
                  </td>
                </tr>
              ) : (
                messages.slice(0, 10).map((msg) => (
                  <tr key={msg.id}>
                    <td>{formatDate(msg.createdAt)}</td>
                    {isSender && (
                      <>
                        <td>{user?.firstName || user?.email || 'You'}</td>
                        <td>{msg.recipientPhone}</td>
                        <td>{computeSenderStatus(msg.status)}</td>
                      </>
                    )}
                    {isReceiver && (
                      <td>
                        <span style={{ display: 'block', fontWeight: 600 }}>
                          {msg.senderName || msg.senderEmail || 'Unknown Sender'}
                        </span>
                        {msg.senderEmail && (
                          <span style={{ fontSize: '0.85em', color: '#64748b' }}>{msg.senderEmail}</span>
                        )}
                      </td>
                    )}
                    <td style={{ fontFamily: 'monospace', fontSize: '0.85em', wordBreak: 'break-all', maxWidth: '200px' }}>
                      {msg.encryptionKeyDisplay || msg.encryptionKey || 'N/A'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

export default Dashboard

