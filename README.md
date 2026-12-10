# TrustVault – Secure Document Sharing Platform

TrustVault is a secure document-sharing platform designed to give users control over their private documents. It provides controlled access, document integrity verification, permission revocation, and audit logging.

## Problem Statement

Sharing confidential documents can create security risks when files reach unauthorized users or when document changes and access activities cannot be tracked.

TrustVault addresses these challenges through secure authentication, permission-based sharing, file integrity checks, and audit trails.

## Key Features

- **User Authentication:** Account registration and login with password hashing and server-side token validation.
- **Private Document Storage:** Uploaded documents remain private by default.
- **Controlled Sharing:** Share documents with specific users using View Only or View + Download permissions.
- **Access Revocation:** Revoke previously granted document permissions.
- **Document Integrity Verification:** SHA-256 hashing to detect document modifications.
- **Audit Trail:** Record important document activities and maintain hash-linked audit events.
- **Secure Document Access:** Verify ownership and sharing permissions before allowing document viewing or downloading.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | Supabase PostgreSQL |
| Authentication | JWT, bcrypt |
| File Upload | Multer |
| Integrity Verification | SHA-256 |
| Version Control | Git and GitHub |

## Project Structure

```text
TrustVault/
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── db.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
└── .gitignore
```

## Security Features

1. Passwords are hashed before storage.
2. Authentication is validated on the backend.
3. Documents are private by default.
4. Access permissions are checked before document operations.
5. SHA-256 hashes help detect file tampering.
6. Audit events are linked using cryptographic hashes.
7. Revoked permissions prevent further shared access.

## Database

TrustVault uses Supabase PostgreSQL to store user information, document metadata, sharing permissions, and audit events.

## Future Enhancements

- Cloud-based private file storage.
- Multi-factor authentication.
- Email notifications for document sharing.
- Advanced audit verification and reporting.
- Deployment with production security configuration.

## Author

**Kinkiri Sandhya**

Computer Science and Engineering

## Repository

[GitHub – TrustVault](https://github.com/kinkirisandhya2005-pixel/TrustVault)
