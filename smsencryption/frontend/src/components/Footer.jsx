import React from 'react'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        © {new Date().getFullYear()} SMS Encryption. All rights reserved.
      </div>
    </footer>
  )
}

export default Footer

