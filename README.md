# SMS Encryption Application

A secure SMS encryption application built with Spring Boot backend and React frontend.

## Features

- **User Authentication**: JWT-based authentication with registration and login
- **AES-256 Encryption**: Military-grade encryption for SMS messages
- **Key Management**: Generate, manage, and rotate encryption keys
- **SMS Sending**: Send encrypted SMS messages to any phone number
- **Message History**: Track all sent and received messages
- **Real-time Status**: Monitor message delivery status
- **Responsive UI**: Modern, professional interface built with React

## Technology Stack

### Backend
- Spring Boot 3.5.7
- Spring Security with JWT
- Spring Data JPA
- H2 Database (development)
- MySQL support (production)
- BouncyCastle for encryption
- Spring Mail for notifications

### Frontend
- React 18
- React Router 6
- Axios for API calls
- Vite for build tooling
- Modern dark theme
- Professional UI/UX

## Quick Start

### Prerequisites
- Java 17 or higher
- Maven 3.6 or higher
- Node.js 16 or higher
- npm or yarn

### Running the Application

1. **Start the Spring Boot backend:**
   ```bash
   ./mvnw spring-boot:run
   ```
   Or on Windows:
   ```bash
   mvnw.cmd spring-boot:run
   ```
   The backend will run on http://localhost:8080

2. **Start the React frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The frontend will run on http://localhost:3000

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080/api
   - H2 Database Console: http://localhost:8080/h2-console
     - JDBC URL: `jdbc:h2:mem:testdb`
     - Username: `sa`
     - Password: `password`

## Project Structure

```
smsencryption/
├── src/main/java/com/smsencryption/  # Spring Boot backend
│   ├── config/                       # Configuration classes
│   ├── controller/                   # REST controllers
│   ├── service/                      # Business logic
│   ├── repository/                   # Data access
│   ├── entity/                       # JPA entities
│   ├── dto/                          # Data transfer objects
│   └── security/                     # Security configuration
├── frontend/                         # React frontend
│   ├── src/
│   │   ├── components/               # Reusable components
│   │   ├── pages/                    # Page components
│   │   ├── context/                  # React context
│   │   ├── services/                 # API services
│   │   └── App.jsx                   # Main app component
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### SMS Management
- `POST /api/sms/send` - Send encrypted SMS
- `GET /api/sms/messages` - Get user's messages
- `GET /api/sms/messages/received` - Get received messages
- `GET /api/sms/messages/{id}` - Get specific message
- `POST /api/sms/messages/{id}/decrypt` - Decrypt message

### Encryption
- `POST /api/encryption/encrypt` - Encrypt text
- `POST /api/encryption/decrypt` - Decrypt text
- `POST /api/encryption/keys/generate` - Generate encryption key

### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/stats` - Get system statistics
- `GET /api/admin/activity-logs` - Get activity logs
- `POST /api/admin/users/manage` - Manage user (activate/deactivate/block)

## Default Admin Credentials

- Username: `admin`
- Password: `admin123`

## Development

### Backend Development
The Spring Boot application uses H2 in-memory database by default. To use MySQL, update `application.properties`.

### Frontend Development
The React app uses Vite for fast development. Hot module replacement is enabled.

## Building for Production

### Backend
```bash
./mvnw clean package
java -jar target/smsencryption-0.0.1-SNAPSHOT.jar
```

### Frontend
```bash
cd frontend
npm run build
```
The built files will be in `frontend/dist/`. You can serve these files with the Spring Boot application or a separate web server.

## License

This project is for educational purposes.
