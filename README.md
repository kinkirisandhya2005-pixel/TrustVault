# TrustVault – Secure Document Sharing Platform

TrustVault is a secure document-sharing platform designed to give users control over their private documents. It provides controlled access, permission-based sharing, document integrity verification, access revocation, and audit logging.

## Problem Statement

Sharing confidential documents can create security risks when files reach unauthorized users or when document changes and access activities cannot be tracked.

TrustVault addresses these challenges through secure authentication, private document storage, permission-based sharing, file integrity checks, and audit trails.

## Objectives

- Keep uploaded documents private by default.
- Allow users to share documents with specific registered users.
- Provide separate view-only and view-and-download permissions.
- Allow document owners to revoke access.
- Detect document modifications using cryptographic hashing.
- Maintain records of important security-related activities.

## Key Features

- **User Authentication:** Account registration and login with password hashing and JWT-based authentication.
- **Private Document Storage:** Uploaded documents are stored in a private Supabase Storage bucket.
- **Controlled Sharing:** Share documents with specific users using View Only or View + Download permissions.
- **Access Revocation:** Revoke previously granted document permissions.
- **Document Integrity Verification:** SHA-256 hashing helps detect changes to uploaded files.
- **Audit Trail:** Record important activities such as document uploads, sharing, revocation, viewing, and downloading.
- **Secure Document Access:** Backend authorization checks document ownership and active sharing permissions before allowing access.
- **Security Center:** Provides document integrity and audit verification information.
- **Document Management:** Users can view, download, share, and manage their documents.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | Supabase PostgreSQL |
| File Storage | Supabase Storage |
| Authentication | JWT, bcrypt |
| File Upload | Multer |
| Document Integrity | SHA-256 |
| API Communication | REST API |
| Version Control | Git and GitHub |
| Deployment | Render |

## System Architecture

```text
              User
               |
               v
        React.js Frontend
               |
               v
        Express.js Backend
               |
       Authentication & Access
           Verification
               |
       +-------+--------+
       |                |
       v                v
 Supabase PostgreSQL  Supabase Storage
       |                |
       v                v
 Documents, Shares   Private Documents
 Audit Events        and Files
```

## Project Structure

```text
TrustVault/
|
|-- backend/
|   |-- middleware/
|   |-- routes/
|   |-- db.js
|   |-- server.js
|   |-- supabase.js
|   |-- package.json
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |-- package.json
|   |-- vite.config.js
|
|-- PROMPTS.md
|-- THREATS.md
|-- README.md
|-- .gitignore
```

## Security Features

1. Passwords are hashed before being stored.
2. JWT authentication is used to validate user requests.
3. Documents are private by default.
4. Backend authorization checks are performed before document access.
5. Sharing permissions determine whether a recipient can view or download a document.
6. Revoked permissions prevent further shared access through the application's authorization checks.
7. SHA-256 hashes help identify document modifications.
8. Audit events use cryptographic hash linking to help detect unauthorized changes.
9. Database protections are used to prevent modification or deletion of audit records.

### Audit Verification Note

Some legacy audit events require further verification because of an earlier timestamp-format issue. The application reports this condition as PARTIALLY VERIFIED rather than incorrectly claiming that every historical event has been verified.

## Database

TrustVault uses Supabase PostgreSQL to store:

- User account information.
- Document metadata.
- Document ownership details.
- Sharing permissions.
- Audit events and integrity-related information.

Supabase Storage is used to store uploaded documents in a private bucket.

## Testing

The following application workflows have been tested during development:

- User registration and login.
- Private document upload.
- Document viewing and downloading.
- Sharing documents with another registered user.
- Accessing shared documents through the recipient account.
- Revoking document access.
- Checking document integrity using SHA-256.
- Recording document-related audit events.

Further security and audit verification testing is important before treating every security requirement as fully verified.

## Future Enhancements

- Multi-factor authentication.
- Email notifications for document sharing.
- Improved verification of legacy audit events.
- Advanced security monitoring and reporting.
- More comprehensive automated security testing.

## AI Assistance

ChatGPT (OpenAI) was used as an AI assistance tool during development for understanding requirements, debugging, code guidance, security discussions, testing suggestions, and documentation.

The developer reviewed, implemented, tested, and modified the generated suggestions as part of the project development process.

Refer to [PROMPTS.md](PROMPTS.md) for details about AI assistance and development prompts.

## Threat Model

Security threats, potential attack scenarios, and mitigation approaches are documented in [THREATS.md](THREATS.md).

## Author

**Kinkiri Sandhya**

Computer Science and Engineering  
Sanskrithi School of Engineering

## GitHub Repository

[TrustVault – GitHub Repository](https://github.com/kinkirisandhya2005-pixel/TrustVault)
