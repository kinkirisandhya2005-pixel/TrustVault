# TrustVault – Secure Document Management Platform

TrustVault is a secure document management platform that allows users to upload, view, download, share, and manage documents with permission-based access control.

It also maintains an audit trail of document activities and uses SHA-256 hashing to help verify document integrity.

## Features

- User registration and login
- Secure document upload and storage
- View and download documents
- Share documents with other registered users
- Permission-based access (View Only and View + Download)
- Revoke document access
- Shared With Me workspace
- Document activity tracking
- Audit trail with hash verification
- Security Center for monitoring audit integrity

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Lucide React

### Backend
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- Multer

### Database and Security
- PostgreSQL
- SHA-256 hashing
- Role and permission-based access control

## Project Structure

```text
TrustVault/
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── uploads/
│   ├── db.js
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   └── App.jsx
│   ├── public/
│   └── package.json
│
└── README.md
```

## Main Modules

1. Dashboard – Overview of document activities.
2. My Documents – Manage uploaded documents.
3. Shared With Me – Access documents shared by other users.
4. Upload Document – Upload files to the workspace.
5. Audit Trail – Track document activities.
6. Security Center – Review audit integrity verification.
7. Settings – Manage workspace settings.

## Security Features

- JWT-based authentication.
- SHA-256 document integrity checks.
- Permission-based document access.
- Document access revocation.
- Audit event recording.
- Hash-based audit-chain verification.

## Testing

The following features were tested:

- Registration and login.
- Document upload, viewing, and downloading.
- Document sharing.
- View-only and View + Download permissions.
- Access revocation.
- Shared document visibility.
- Audit event recording.

**Audit verification note:** The current test environment reports partially verified audit records because some older legacy records lack timestamp information required for verification. This does not by itself indicate tampering.

## Running the Project

### Backend

```bash
cd backend
npm install
node server.js
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL displayed by Vite in your browser.

## Project Goal

To provide a secure and organized workspace for document management with controlled sharing, integrity checking, and activity monitoring.

---

**Project Name:** TrustVault  
**Category:** Full-Stack Web Application  
**Status:** Developed and tested