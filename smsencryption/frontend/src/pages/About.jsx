import React from 'react'

const About = () => {
  return (
    <main className="container">
      <header className="hero container">
        <h1 className="m-0">About SMS Encryption</h1>
        <p className="lead">Secure your communications with military-grade encryption</p>
      </header>

      <section className="container section">
        <h2>Our Mission</h2>
        <p>
          SMS Encryption provides a secure platform for sending and receiving encrypted text messages. We use
          AES-256 encryption, the same standard used by banks and governments, to ensure your messages remain
          private and secure.
        </p>
      </section>

      <section className="container section">
        <h2>Features</h2>
        <div className="grid-3">
          <div className="feature">
            <h3>🔒 End-to-End Encryption</h3>
            <p>Your messages are encrypted before transmission and can only be decrypted by the intended recipient.</p>
          </div>
          <div className="feature">
            <h3>🔑 Key Management</h3>
            <p>Generate and manage encryption keys securely. Keys are never stored in plain text.</p>
          </div>
          <div className="feature">
            <h3>📱 Universal Compatibility</h3>
            <p>Works with all mobile carriers worldwide. Send encrypted messages to any phone number.</p>
          </div>
          <div className="feature">
            <h3>📊 Message History</h3>
            <p>Track all your sent and received messages with comprehensive history and status tracking.</p>
          </div>
          <div className="feature">
            <h3>👥 Role-Based Access</h3>
            <p>Different roles for senders, receivers, and administrators with appropriate permissions.</p>
          </div>
          <div className="feature">
            <h3>⚡ Real-Time Status</h3>
            <p>Monitor message delivery status in real-time. Know when your messages are sent and received.</p>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2>Security</h2>
        <p>
          We take security seriously. All messages are encrypted using AES-256, and we use JWT tokens for
          authentication. Passwords are hashed using BCrypt, and we implement role-based access control to
          ensure only authorized users can access sensitive features.
        </p>
      </section>

      <section className="container section">
        <h2>Contact</h2>
        <p>For questions or support, please contact us through the application.</p>
      </section>
    </main>
  )
}

export default About

