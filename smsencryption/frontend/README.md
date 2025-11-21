# SMS Encryption - React Frontend

This is the React frontend for the SMS Encryption application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The app will run on http://localhost:3000

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

- `src/` - Source files
  - `components/` - Reusable components (Navbar, Footer)
  - `pages/` - Page components
  - `context/` - React context (AuthContext)
  - `services/` - API service layer
  - `App.jsx` - Main app component with routing
  - `main.jsx` - Entry point
  - `index.css` - Global styles

## Features

- User authentication (Login, Register, Receiver Login/Register)
- Dashboard for Sender, Receiver, and Admin roles
- Send encrypted SMS messages
- Encryption/Decryption tools
- Message history and management
- Admin dashboard with user management

## Backend Integration

The frontend communicates with the Spring Boot backend running on http://localhost:8080. The Vite dev server is configured to proxy API requests to the backend.

