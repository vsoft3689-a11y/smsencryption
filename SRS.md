# Software Requirements Specification (SRS)
## SMS Encryption Application

**Version:** 1.0  
**Date:** December 2024  
**Document Status:** Draft

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [System Features](#3-system-features)
4. [External Interface Requirements](#4-external-interface-requirements)
5. [System Requirements](#5-system-requirements)
6. [Non-Functional Requirements](#6-non-functional-requirements)
7. [Appendices](#7-appendices)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) document provides a comprehensive description of the SMS Encryption Application. It details the functional and non-functional requirements, system architecture, and design constraints. This document is intended for developers, testers, project managers, and stakeholders involved in the development and maintenance of the system.

### 1.2 Scope
The SMS Encryption Application is a secure web-based platform that enables users to send and receive encrypted SMS messages. The system provides:

- User authentication and authorization with role-based access control
- AES-256 encryption for SMS messages
- Encryption key generation and management
- Message sending, receiving, and decryption capabilities
- Administrative dashboard for user and system management
- Reporting and activity logging features

**In Scope:**
- Web-based user interface (React frontend)
- RESTful API backend (Spring Boot)
- User registration and authentication
- SMS encryption and decryption
- Key management
- Message history and tracking
- Admin functionality
- User reporting system

**Out of Scope:**
- Actual SMS gateway integration (currently simulated)
- Mobile application
- Real-time messaging
- End-to-end encryption key exchange protocols
- Multi-factor authentication
- Payment processing

### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|------|------------|
| **SRS** | Software Requirements Specification |
| **JWT** | JSON Web Token - A token-based authentication mechanism |
| **AES** | Advanced Encryption Standard - A symmetric encryption algorithm |
| **REST** | Representational State Transfer - An architectural style for web services |
| **API** | Application Programming Interface |
| **DTO** | Data Transfer Object |
| **JPA** | Java Persistence API |
| **CORS** | Cross-Origin Resource Sharing |
| **IV** | Initialization Vector - Used in encryption algorithms |
| **BCrypt** | A password hashing function |

### 1.4 References
- Spring Boot Documentation: https://spring.io/projects/spring-boot
- React Documentation: https://react.dev/
- AES Encryption Standard: FIPS PUB 197
- JWT Specification: RFC 7519
- OWASP Security Guidelines

### 1.5 Overview
This document is organized into seven main sections:
- **Section 1**: Introduction and document overview
- **Section 2**: Overall description of the system
- **Section 3**: Detailed system features and requirements
- **Section 4**: External interface requirements
- **Section 5**: System requirements (hardware and software)
- **Section 6**: Non-functional requirements
- **Section 7**: Appendices with additional information

---

## 2. Overall Description

### 2.1 Product Perspective
The SMS Encryption Application is a standalone web application that operates independently. It consists of:

- **Frontend**: React-based single-page application (SPA)
- **Backend**: Spring Boot REST API server
- **Database**: MySQL (production) / H2 (development)
- **Security Layer**: Spring Security with JWT authentication

The system interfaces with:
- Web browsers (Chrome, Firefox, Safari, Edge)
- Database management systems
- Email service (for notifications - optional)

### 2.2 Product Functions
The system provides the following major functions:

1. **User Management**
   - User registration (Sender and Receiver roles)
   - User authentication (login/logout)
   - Profile management
   - Account activation/deactivation

2. **Encryption Services**
   - AES-256 encryption of messages
   - Encryption key generation
   - Key management (create, view, deactivate)
   - Message decryption

3. **SMS Management**
   - Send encrypted SMS messages
   - View sent messages
   - View received messages
   - Message status tracking (PENDING, SENT, DELIVERED, READ, FAILED)
   - Message decryption

4. **Administrative Functions**
   - User management (view, activate, deactivate, block)
   - System statistics
   - Activity logs
   - Suspicious user detection
   - Report management

5. **Reporting System**
   - Users can report other users
   - Admin can review and resolve reports

### 2.3 User Classes and Characteristics

#### 2.3.1 Sender
- **Description**: Users who send encrypted SMS messages
- **Characteristics**: 
  - Can register with email and phone number
  - Can generate encryption keys
  - Can send encrypted messages
  - Can view their sent message history
  - Can decrypt their own messages

#### 2.3.2 Receiver
- **Description**: Users who receive encrypted SMS messages
- **Characteristics**:
  - Can register with email and phone number
  - Can view received messages
  - Can decrypt received messages (with correct key)
  - Can report senders for inappropriate content

#### 2.3.3 Administrator
- **Description**: System administrators with full access
- **Characteristics**:
  - Can view all users
  - Can manage user accounts (activate, deactivate, block)
  - Can view system statistics
  - Can view activity logs
  - Can identify suspicious users
  - Can resolve user reports
  - Default credentials: admin/admin123

### 2.4 Operating Environment
- **Development Environment**:
  - Java 17 or higher
  - Maven 3.6 or higher
  - Node.js 16 or higher
  - npm or yarn
  - H2 Database (in-memory)

- **Production Environment**:
  - Java 17 or higher
  - MySQL 8.0 or higher
  - Web server (Tomcat embedded or standalone)
  - Modern web browsers (Chrome, Firefox, Safari, Edge - latest versions)

### 2.5 Design and Implementation Constraints
- **Technology Stack Constraints**:
  - Backend must use Spring Boot 3.5.7
  - Frontend must use React 18
  - Database must support JPA/Hibernate
  - Must use JWT for authentication

- **Security Constraints**:
  - All passwords must be hashed using BCrypt
  - All API endpoints (except authentication) must be protected
  - Encryption must use AES-256
  - HTTPS must be used in production

- **Performance Constraints**:
  - API response time should be < 500ms for most operations
  - Frontend should load in < 3 seconds
  - Database queries should be optimized

### 2.6 Assumptions and Dependencies
**Assumptions:**
- Users have access to modern web browsers
- Users have stable internet connection
- Users understand basic encryption concepts
- SMS gateway integration will be implemented in future phases
- Email service is available for notifications (optional)

**Dependencies:**
- Spring Boot framework
- React library
- MySQL database (production)
- BouncyCastle encryption library
- JWT library (jjwt)
- Axios for HTTP requests

---

## 3. System Features

### 3.1 User Authentication and Authorization

#### 3.1.1 User Registration
**Priority**: High  
**Description**: Users can register for new accounts with different roles.

**Functional Requirements:**
- **FR-1.1**: The system shall allow users to register with the following information:
  - First Name (required, max 50 characters)
  - Last Name (required, max 50 characters)
  - Email (required, unique, valid email format)
  - Phone Number (required, unique, max 20 characters)
  - Password (required, minimum 6 characters)
  - Account Type (SENDER or RECEIVER)

- **FR-1.2**: The system shall validate all input fields before registration.

- **FR-1.3**: The system shall check for duplicate email and phone number.

- **FR-1.4**: The system shall hash passwords using BCrypt before storage.

- **FR-1.5**: The system shall assign the appropriate role (SENDER or RECEIVER) based on account type.

- **FR-1.6**: The system shall return a JWT token upon successful registration.

- **FR-1.7**: The system shall return appropriate error messages for validation failures.

**API Endpoint**: `POST /api/auth/register`

**Input**: RegisterRequest DTO
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890",
  "password": "password123",
  "accountType": "SENDER"
}
```

**Output**: AuthResponse DTO
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "john.doe@example.com",
  "role": "SENDER"
}
```

#### 3.1.2 User Login
**Priority**: High  
**Description**: Registered users can authenticate to access the system.

**Functional Requirements:**
- **FR-2.1**: The system shall allow users to login with email and password.

- **FR-2.2**: The system shall validate credentials against the database.

- **FR-2.3**: The system shall check if the user account is active.

- **FR-2.4**: The system shall return a JWT token upon successful authentication.

- **FR-2.5**: The system shall return error message for invalid credentials.

- **FR-2.6**: JWT token shall expire after 24 hours (86400000 milliseconds).

**API Endpoint**: `POST /api/auth/login`

**Input**: LoginRequest DTO
```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Output**: AuthResponse DTO
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "john.doe@example.com",
  "role": "SENDER"
}
```

#### 3.1.3 JWT Authentication
**Priority**: High  
**Description**: All protected API endpoints require valid JWT token.

**Functional Requirements:**
- **FR-3.1**: The system shall validate JWT token on each API request.

- **FR-3.2**: The system shall extract user information from JWT token.

- **FR-3.3**: The system shall reject requests with invalid or expired tokens.

- **FR-3.4**: The system shall return 401 Unauthorized for invalid tokens.

### 3.2 Encryption Services

#### 3.2.1 Encryption Key Generation
**Priority**: High  
**Description**: Users can generate AES-256 encryption keys.

**Functional Requirements:**
- **FR-4.1**: The system shall generate AES-256 encryption keys using secure random generation.

- **FR-4.2**: The system shall allow users to assign a name to each key.

- **FR-4.3**: The system shall store keys associated with the user account.

- **FR-4.4**: The system shall create a SHA-256 hash of the key for identification.

- **FR-4.5**: The system shall return the key in Base64 encoded format.

- **FR-4.6**: The system shall mark keys as active by default.

**API Endpoint**: `POST /api/encryption/keys/generate`

**Input**: KeyGenerationRequest DTO
```json
{
  "keyName": "My Encryption Key"
}
```

**Output**: KeyResponse DTO
```json
{
  "id": 1,
  "keyName": "My Encryption Key",
  "key": "base64EncodedKey...",
  "keyHash": "sha256Hash...",
  "isActive": true,
  "createdAt": "2024-12-01T10:00:00"
}
```

#### 3.2.2 Message Encryption
**Priority**: High  
**Description**: Users can encrypt plaintext messages using encryption keys.

**Functional Requirements:**
- **FR-5.1**: The system shall encrypt plaintext using AES-256/CBC/PKCS5Padding.

- **FR-5.2**: The system shall generate a random 16-byte IV for each encryption.

- **FR-5.3**: The system shall combine IV and encrypted data.

- **FR-5.4**: The system shall return Base64 encoded encrypted text.

- **FR-5.5**: The system shall validate that the key is in correct format.

**API Endpoint**: `POST /api/encryption/encrypt`

**Input**: EncryptionRequest DTO
```json
{
  "plaintext": "Hello, this is a secret message",
  "key": "base64EncodedKey..."
}
```

**Output**: EncryptionResponse DTO
```json
{
  "encryptedText": "base64EncodedEncryptedData...",
  "algorithm": "AES-256"
}
```

#### 3.2.3 Message Decryption
**Priority**: High  
**Description**: Users can decrypt encrypted messages using the correct key.

**Functional Requirements:**
- **FR-6.1**: The system shall decrypt encrypted text using AES-256/CBC/PKCS5Padding.

- **FR-6.2**: The system shall extract IV from the encrypted data.

- **FR-6.3**: The system shall validate the key format.

- **FR-6.4**: The system shall return plaintext upon successful decryption.

- **FR-6.5**: The system shall return error if decryption fails (wrong key or corrupted data).

**API Endpoint**: `POST /api/encryption/decrypt`

**Input**: DecryptRequest DTO
```json
{
  "encryptedText": "base64EncodedEncryptedData...",
  "key": "base64EncodedKey..."
}
```

**Output**: DecryptResponse DTO
```json
{
  "plaintext": "Hello, this is a secret message"
}
```

#### 3.2.4 Key Management
**Priority**: Medium  
**Description**: Users can view and manage their encryption keys.

**Functional Requirements:**
- **FR-7.1**: The system shall allow users to view all their keys.

- **FR-7.2**: The system shall allow users to view only active keys.

- **FR-7.3**: The system shall allow users to deactivate keys.

- **FR-7.4**: The system shall display keys sorted by creation date (newest first).

**API Endpoints**:
- `GET /api/encryption/keys` - Get all user keys
- `GET /api/encryption/keys/active` - Get active keys only
- `PUT /api/encryption/keys/{keyId}/deactivate` - Deactivate a key

### 3.3 SMS Management

#### 3.3.1 Send Encrypted SMS
**Priority**: High  
**Description**: Users can send encrypted SMS messages to recipients.

**Functional Requirements:**
- **FR-8.1**: The system shall allow authenticated users to send encrypted SMS.

- **FR-8.2**: The system shall require recipient phone number.

- **FR-8.3**: The system shall require original message (plaintext).

- **FR-8.4**: The system shall encrypt the message before sending.

- **FR-8.5**: The system shall store both original and encrypted messages.

- **FR-8.6**: The system shall store the encryption key (for display/sharing).

- **FR-8.7**: The system shall set initial status as PENDING.

- **FR-8.8**: The system shall associate the message with the sender.

- **FR-8.9**: The system shall support optional recipient email.

**API Endpoint**: `POST /api/sms/send`

**Input**: SMSRequest DTO
```json
{
  "recipientPhone": "+1234567890",
  "recipientEmail": "recipient@example.com",
  "message": "Hello, this is a secret message",
  "encryptionKey": "base64EncodedKey..."
}
```

**Output**: SMSResponse DTO
```json
{
  "id": 1,
  "recipientPhone": "+1234567890",
  "encryptedMessage": "base64EncodedEncryptedData...",
  "encryptionKeyDisplay": "base64EncodedKey...",
  "status": "PENDING",
  "sentAt": "2024-12-01T10:00:00"
}
```

#### 3.3.2 View Sent Messages
**Priority**: Medium  
**Description**: Users can view all messages they have sent.

**Functional Requirements:**
- **FR-9.1**: The system shall display all messages sent by the authenticated user.

- **FR-9.2**: The system shall display message status, recipient, and timestamp.

- **FR-9.3**: The system shall not display the original plaintext by default.

- **FR-9.4**: The system shall allow users to decrypt messages they sent.

**API Endpoint**: `GET /api/sms/messages`

**Output**: List of SMSResponse DTOs

#### 3.3.3 View Received Messages
**Priority**: Medium  
**Description**: Users can view messages sent to their phone number.

**Functional Requirements:**
- **FR-10.1**: The system shall display messages where recipient phone matches user's phone.

- **FR-10.2**: The system shall display encrypted message and encryption key.

- **FR-10.3**: The system shall allow users to decrypt received messages.

**API Endpoint**: `GET /api/sms/messages/received`

**Output**: List of SMSResponse DTOs

#### 3.3.4 View Specific Message
**Priority**: Low  
**Description**: Users can view details of a specific message.

**Functional Requirements:**
- **FR-11.1**: The system shall allow users to view a specific message by ID.

- **FR-11.2**: The system shall verify that the user has permission to view the message (sender or recipient).

- **FR-11.3**: The system shall return 404 if message not found or unauthorized.

**API Endpoint**: `GET /api/sms/messages/{id}`

#### 3.3.5 Decrypt Message
**Priority**: High  
**Description**: Users can decrypt messages using the encryption key.

**Functional Requirements:**
- **FR-12.1**: The system shall allow users to decrypt messages they sent or received.

- **FR-12.2**: The system shall require the encryption key for decryption.

- **FR-12.3**: The system shall return plaintext if key is correct.

- **FR-12.4**: The system shall return error if key is incorrect.

**API Endpoint**: `POST /api/sms/messages/{id}/decrypt`

**Input**: DecryptRequest DTO
```json
{
  "key": "base64EncodedKey..."
}
```

**Output**: DecryptResponse DTO
```json
{
  "plaintext": "Hello, this is a secret message"
}
```

#### 3.3.6 Message Status Management
**Priority**: Medium  
**Description**: Users can update message status.

**Functional Requirements:**
- **FR-13.1**: The system shall allow updating message status.

- **FR-13.2**: Valid statuses: PENDING, SENT, DELIVERED, READ, FAILED.

- **FR-13.3**: The system shall update timestamps (sentAt, deliveredAt) based on status.

**API Endpoint**: `POST /api/sms/messages/{id}/status?status={status}`

#### 3.3.7 Filter Messages by Status
**Priority**: Low  
**Description**: Users can filter messages by status.

**Functional Requirements:**
- **FR-14.1**: The system shall allow filtering messages by status.

**API Endpoint**: `GET /api/sms/messages/status/{status}`

### 3.4 Administrative Functions

#### 3.4.1 View All Users
**Priority**: High  
**Description**: Administrators can view all registered users.

**Functional Requirements:**
- **FR-15.1**: Only users with ADMIN role can access this feature.

- **FR-15.2**: The system shall display all users with their details.

- **FR-15.3**: The system shall not display passwords.

**API Endpoint**: `GET /api/admin/users`

**Output**: List of UserInfo DTOs

#### 3.4.2 View User Details
**Priority**: Medium  
**Description**: Administrators can view details of a specific user.

**Functional Requirements:**
- **FR-16.1**: Only users with ADMIN role can access this feature.

- **FR-16.2**: The system shall display user details including role, status, and creation date.

**API Endpoint**: `GET /api/admin/users/{userId}`

#### 3.4.3 Manage User Account
**Priority**: High  
**Description**: Administrators can activate, deactivate, or block user accounts.

**Functional Requirements:**
- **FR-17.1**: Only users with ADMIN role can manage user accounts.

- **FR-17.2**: The system shall allow activating user accounts.

- **FR-17.3**: The system shall allow deactivating user accounts.

- **FR-17.4**: The system shall allow blocking user accounts.

- **FR-17.5**: Deactivated/blocked users cannot login.

**API Endpoint**: `POST /api/admin/users/manage`

**Input**: UserManagementRequest DTO
```json
{
  "userId": 1,
  "action": "DEACTIVATE"
}
```

**Actions**: ACTIVATE, DEACTIVATE, BLOCK

#### 3.4.4 View System Statistics
**Priority**: Medium  
**Description**: Administrators can view system-wide statistics.

**Functional Requirements:**
- **FR-18.1**: Only users with ADMIN role can access statistics.

- **FR-18.2**: The system shall display:
  - Total number of users
  - Number of active users
  - Total number of messages

**API Endpoint**: `GET /api/admin/stats`

**Output**:
```json
{
  "totalUsers": 100,
  "activeUsers": 85,
  "totalMessages": 500
}
```

#### 3.4.5 View Activity Logs
**Priority**: Medium  
**Description**: Administrators can view system activity logs.

**Functional Requirements:**
- **FR-19.1**: Only users with ADMIN role can access activity logs.

- **FR-19.2**: The system shall log user activities (registration, login, message sending, etc.).

- **FR-19.3**: The system shall display logs with timestamps and user information.

**API Endpoint**: `GET /api/admin/activity-logs`

#### 3.4.6 View Suspicious Users
**Priority**: Low  
**Description**: Administrators can identify potentially suspicious users.

**Functional Requirements:**
- **FR-20.1**: Only users with ADMIN role can access this feature.

- **FR-20.2**: The system shall identify users with unusual activity patterns.

**API Endpoint**: `GET /api/admin/suspicious-users`

### 3.5 Reporting System

#### 3.5.1 Report User
**Priority**: Medium  
**Description**: Users can report other users for inappropriate behavior.

**Functional Requirements:**
- **FR-21.1**: The system shall allow users to report other users.

- **FR-21.2**: The system shall require a reason for the report.

- **FR-21.3**: The system shall store the reporter and reported user information.

- **FR-21.4**: The system shall set initial report status as PENDING.

**API Endpoint**: `POST /api/reports`

**Input**: ReportRequest DTO
```json
{
  "reportedUserId": 2,
  "reason": "Inappropriate content in messages"
}
```

#### 3.5.2 View Reports (Admin)
**Priority**: Medium  
**Description**: Administrators can view and manage user reports.

**Functional Requirements:**
- **FR-22.1**: Only users with ADMIN role can view reports.

- **FR-22.2**: The system shall display all reports with status.

- **FR-22.3**: Administrators can approve or reject reports.

- **FR-22.4**: The system shall track which admin resolved the report.

**API Endpoint**: `GET /api/admin/reports`

---

## 4. External Interface Requirements

### 4.1 User Interfaces

#### 4.1.1 Web Application Interface
**Description**: The system provides a React-based single-page application.

**Requirements:**
- **UI-1.1**: The interface shall be responsive and work on desktop and tablet devices.

- **UI-1.2**: The interface shall support modern browsers (Chrome, Firefox, Safari, Edge - latest 2 versions).

- **UI-1.3**: The interface shall provide:
  - Home page
  - Login page
  - Registration page (Sender and Receiver)
  - Dashboard (role-based)
  - Encryption page
  - Decryption page
  - Send SMS page
  - Message history page
  - Admin dashboard (for administrators)
  - About page

- **UI-1.4**: The interface shall display error messages clearly.

- **UI-1.5**: The interface shall provide loading indicators for async operations.

- **UI-1.6**: The interface shall use a modern, professional design with dark theme.

#### 4.1.2 Navigation
**Requirements:**
- **UI-2.1**: The interface shall provide a navigation bar with:
  - Home link
  - About link
  - Login/Logout button
  - Dashboard link (when authenticated)
  - Admin Dashboard link (for administrators)

### 4.2 Hardware Interfaces
Not applicable - web-based application.

### 4.3 Software Interfaces

#### 4.3.1 Database Interface
**Description**: The system interfaces with MySQL (production) or H2 (development) database.

**Requirements:**
- **SI-1.1**: The system shall use JPA/Hibernate for database operations.

- **SI-1.2**: The system shall support the following entities:
  - Users
  - SMS Messages
  - Encryption Keys
  - Reports

- **SI-1.3**: Database connection shall be configurable via application.properties.

#### 4.3.2 Email Service Interface (Optional)
**Description**: The system may interface with email service for notifications.

**Requirements:**
- **SI-2.1**: The system shall support SMTP email configuration.

- **SI-2.2**: Email service is optional and can be disabled.

### 4.4 Communication Interfaces

#### 4.4.1 HTTP/HTTPS
**Requirements:**
- **CI-1.1**: The system shall communicate over HTTP (development) or HTTPS (production).

- **CI-1.2**: The system shall use RESTful API architecture.

- **CI-1.3**: The system shall support CORS for cross-origin requests.

- **CI-1.4**: API responses shall be in JSON format.

#### 4.4.2 API Endpoints
All API endpoints are prefixed with `/api/`:

- Authentication: `/api/auth/*`
- SMS: `/api/sms/*`
- Encryption: `/api/encryption/*`
- Admin: `/api/admin/*`
- Reports: `/api/reports/*`

---

## 5. System Requirements

### 5.1 Functional Requirements Summary

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-1.1 to FR-1.7 | User Registration | High |
| FR-2.1 to FR-2.6 | User Login | High |
| FR-3.1 to FR-3.4 | JWT Authentication | High |
| FR-4.1 to FR-4.6 | Key Generation | High |
| FR-5.1 to FR-5.5 | Message Encryption | High |
| FR-6.1 to FR-6.5 | Message Decryption | High |
| FR-7.1 to FR-7.4 | Key Management | Medium |
| FR-8.1 to FR-8.9 | Send SMS | High |
| FR-9.1 to FR-9.4 | View Sent Messages | Medium |
| FR-10.1 to FR-10.3 | View Received Messages | Medium |
| FR-11.1 to FR-11.3 | View Specific Message | Low |
| FR-12.1 to FR-12.4 | Decrypt Message | High |
| FR-13.1 to FR-13.3 | Message Status Management | Medium |
| FR-14.1 | Filter Messages by Status | Low |
| FR-15.1 to FR-15.3 | View All Users (Admin) | High |
| FR-16.1 to FR-16.2 | View User Details (Admin) | Medium |
| FR-17.1 to FR-17.5 | Manage User Account (Admin) | High |
| FR-18.1 to FR-18.2 | System Statistics (Admin) | Medium |
| FR-19.1 to FR-19.3 | Activity Logs (Admin) | Medium |
| FR-20.1 to FR-20.2 | Suspicious Users (Admin) | Low |
| FR-21.1 to FR-21.4 | Report User | Medium |
| FR-22.1 to FR-22.4 | View Reports (Admin) | Medium |

### 5.2 Hardware Requirements

#### 5.2.1 Server Requirements
- **Minimum**:
  - CPU: 2 cores
  - RAM: 4 GB
  - Storage: 20 GB
  - Network: 10 Mbps

- **Recommended**:
  - CPU: 4 cores
  - RAM: 8 GB
  - Storage: 50 GB SSD
  - Network: 100 Mbps

#### 5.2.2 Client Requirements
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Minimum screen resolution: 1024x768
- Internet connection: 1 Mbps minimum

### 5.3 Software Requirements

#### 5.3.1 Server Software
- **Operating System**: Linux, Windows Server, or macOS
- **Java Runtime**: Java 17 or higher
- **Database**: MySQL 8.0+ (production) or H2 (development)
- **Web Server**: Embedded Tomcat (Spring Boot) or standalone Tomcat

#### 5.3.2 Development Software
- **Backend**:
  - Java Development Kit (JDK) 17+
  - Maven 3.6+
  - IDE (IntelliJ IDEA, Eclipse, or VS Code)

- **Frontend**:
  - Node.js 16+
  - npm or yarn
  - Modern code editor

#### 5.3.3 Dependencies
**Backend Dependencies:**
- Spring Boot 3.5.7
- Spring Security
- Spring Data JPA
- JWT (jjwt) 0.11.5
- BouncyCastle 1.70
- MySQL Connector
- H2 Database (development)

**Frontend Dependencies:**
- React 18.2.0
- React Router 6.20.0
- Axios 1.6.2
- Vite 5.0.8

---

## 6. Non-Functional Requirements

### 6.1 Performance Requirements

#### 6.1.1 Response Time
- **PR-1**: API response time shall be < 500ms for 95% of requests.
- **PR-2**: Page load time shall be < 3 seconds.
- **PR-3**: Encryption/decryption operations shall complete in < 200ms.

#### 6.1.2 Throughput
- **PR-4**: The system shall support at least 100 concurrent users.
- **PR-5**: The system shall handle at least 1000 API requests per minute.

#### 6.1.3 Scalability
- **PR-6**: The system architecture shall support horizontal scaling.
- **PR-7**: Database queries shall be optimized with proper indexing.

### 6.2 Security Requirements

#### 6.2.1 Authentication and Authorization
- **SR-1**: All passwords shall be hashed using BCrypt with appropriate salt rounds.
- **SR-2**: JWT tokens shall expire after 24 hours.
- **SR-3**: JWT secret key shall be configurable and strong (minimum 32 characters).
- **SR-4**: All API endpoints (except authentication) shall require valid JWT token.
- **SR-5**: Role-based access control shall be enforced at API level.

#### 6.2.2 Data Protection
- **SR-6**: All sensitive data (passwords, encryption keys) shall be encrypted at rest.
- **SR-7**: HTTPS shall be used in production environment.
- **SR-8**: SQL injection prevention through parameterized queries (JPA).
- **SR-9**: XSS prevention through input validation and output encoding.
- **SR-10**: CORS shall be configured appropriately.

#### 6.2.3 Encryption
- **SR-11**: SMS messages shall be encrypted using AES-256.
- **SR-12**: Encryption keys shall be generated using secure random number generator.
- **SR-13**: IV (Initialization Vector) shall be unique for each encryption operation.

### 6.3 Reliability Requirements

#### 6.3.1 Availability
- **RR-1**: The system shall have 99% uptime (excluding planned maintenance).
- **RR-2**: The system shall handle database connection failures gracefully.

#### 6.3.2 Error Handling
- **RR-3**: The system shall provide meaningful error messages to users.
- **RR-4**: The system shall log all errors for debugging.
- **RR-5**: The system shall not expose sensitive information in error messages.

#### 6.3.3 Data Integrity
- **RR-6**: Database transactions shall ensure data consistency.
- **RR-7**: The system shall validate all input data before processing.

### 6.4 Usability Requirements

#### 6.4.1 User Interface
- **UR-1**: The interface shall be intuitive and easy to navigate.
- **UR-2**: The interface shall provide clear feedback for user actions.
- **UR-3**: The interface shall be accessible (WCAG 2.1 Level AA compliance recommended).
- **UR-4**: Error messages shall be user-friendly and actionable.

#### 6.4.2 Documentation
- **UR-5**: The system shall provide user documentation.
- **UR-6**: API documentation shall be available (Swagger/OpenAPI recommended).

### 6.5 Maintainability Requirements

#### 6.5.1 Code Quality
- **MR-1**: Code shall follow Java and JavaScript best practices.
- **MR-2**: Code shall be well-documented with comments.
- **MR-3**: Code shall be modular and follow SOLID principles.

#### 6.5.2 Testing
- **MR-4**: Unit tests shall cover critical business logic.
- **MR-5**: Integration tests shall cover API endpoints.
- **MR-6**: Code coverage shall be at least 70% for critical components.

### 6.6 Portability Requirements
- **POR-1**: The system shall run on any platform supporting Java 17+.
- **POR-2**: The frontend shall work on all modern web browsers.

### 6.7 Compatibility Requirements
- **CR-1**: The system shall be compatible with MySQL 8.0+.
- **CR-2**: The system shall support Java 17 and higher.
- **CR-3**: The frontend shall support React 18+.

---

## 7. Appendices

### 7.1 Data Models

#### 7.1.1 User Entity
```
- id: Long (Primary Key)
- firstName: String (max 50, required)
- lastName: String (max 50, required)
- email: String (max 100, unique, required)
- phone: String (max 20, unique, required)
- password: String (min 6, required, hashed)
- role: Enum (SENDER, RECEIVER, ADMIN)
- isActive: Boolean (default: true)
- createdAt: LocalDateTime
- updatedAt: LocalDateTime
```

#### 7.1.2 SMS Entity
```
- id: Long (Primary Key)
- user: User (Many-to-One, required)
- recipientPhone: String (max 20, required)
- recipientEmail: String (max 100, optional)
- originalMessage: String (TEXT, required)
- encryptedMessage: String (TEXT, required)
- encryptionKeyDisplay: String (TEXT)
- status: Enum (PENDING, SENT, DELIVERED, READ, FAILED)
- sentAt: LocalDateTime
- deliveredAt: LocalDateTime
- createdAt: LocalDateTime
- updatedAt: LocalDateTime
```

#### 7.1.3 EncryptionKey Entity
```
- id: Long (Primary Key)
- user: User (Many-to-One, required)
- keyName: String (max 100, required)
- key: String (TEXT, required)
- keyHash: String (required)
- isActive: Boolean (default: true)
- createdAt: LocalDateTime
- updatedAt: LocalDateTime
```

#### 7.1.4 Report Entity
```
- id: Long (Primary Key)
- reporter: User (Many-to-One, required)
- reportedUser: User (Many-to-One, required)
- reason: String (TEXT, max 500, required)
- status: Enum (PENDING, APPROVED, REJECTED)
- resolvedBy: User (Many-to-One, optional)
- createdAt: LocalDateTime
- updatedAt: LocalDateTime
- resolvedAt: LocalDateTime
```

### 7.2 API Endpoints Summary

#### Authentication Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | User registration | No |
| POST | `/api/auth/login` | User login | No |

#### SMS Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/sms/send` | Send encrypted SMS | Yes |
| GET | `/api/sms/messages` | Get user's sent messages | Yes |
| GET | `/api/sms/messages/received` | Get received messages | Yes |
| GET | `/api/sms/messages/{id}` | Get specific message | Yes |
| GET | `/api/sms/messages/status/{status}` | Filter messages by status | Yes |
| POST | `/api/sms/messages/{id}/status` | Update message status | Yes |
| POST | `/api/sms/messages/{id}/decrypt` | Decrypt message | Yes |

#### Encryption Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/encryption/encrypt` | Encrypt text | Yes |
| POST | `/api/encryption/decrypt` | Decrypt text | Yes |
| POST | `/api/encryption/keys/generate` | Generate encryption key | Yes |
| GET | `/api/encryption/keys` | Get all user keys | Yes |
| GET | `/api/encryption/keys/active` | Get active keys | Yes |
| PUT | `/api/encryption/keys/{keyId}/deactivate` | Deactivate key | Yes |

#### Admin Endpoints
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/api/admin/users` | Get all users | Yes | ADMIN |
| GET | `/api/admin/users/{userId}` | Get user details | Yes | ADMIN |
| POST | `/api/admin/users/manage` | Manage user account | Yes | ADMIN |
| GET | `/api/admin/stats` | Get system statistics | Yes | ADMIN |
| GET | `/api/admin/activity-logs` | Get activity logs | Yes | ADMIN |
| GET | `/api/admin/suspicious-users` | Get suspicious users | Yes | ADMIN |

### 7.3 Error Codes

| HTTP Code | Description |
|-----------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input or validation error |
| 401 | Unauthorized - Authentication required or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Server error |

### 7.4 Configuration

#### 7.4.1 Application Properties
Key configuration parameters:
- `jwt.secret`: JWT secret key (minimum 32 characters)
- `jwt.expiration`: JWT expiration time in milliseconds (default: 86400000)
- `encryption.algorithm`: Encryption algorithm (default: AES)
- `encryption.keySize`: Key size in bits (default: 256)
- `encryption.transformation`: Cipher transformation (default: AES/CBC/PKCS5Padding)
- Database connection settings (MySQL or H2)

### 7.5 Glossary

- **AES**: Advanced Encryption Standard, a symmetric encryption algorithm
- **BCrypt**: A password hashing function
- **CORS**: Cross-Origin Resource Sharing, a mechanism for cross-domain requests
- **DTO**: Data Transfer Object, an object that carries data between processes
- **IV**: Initialization Vector, used in encryption to ensure uniqueness
- **JPA**: Java Persistence API, a specification for object-relational mapping
- **JWT**: JSON Web Token, a compact token format for authentication
- **REST**: Representational State Transfer, an architectural style for web services
- **SMS**: Short Message Service, text messaging service

### 7.6 Revision History

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0 | December 2024 | Development Team | Initial SRS document |

---

## Document Approval

**Prepared by:** Development Team  
**Reviewed by:** [To be filled]  
**Approved by:** [To be filled]  
**Date:** [To be filled]

---

**End of Document**

