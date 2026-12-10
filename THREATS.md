# TrustVault – Threat Model

## 1. Project Overview

TrustVault is a secure document-sharing and management platform. It allows registered users to upload private documents, share them with selected users, control viewing and downloading permissions, revoke access, and track document activities.

## 2. Assets We Protect

- User accounts and authentication tokens.
- Uploaded documents.
- Document ownership information.
- Sharing permissions.
- Audit trail records.
- Document integrity hashes.

## 3. Security Threats and Mitigations

### Threat 1: Unauthorized Document Access

**Risk:** An unapproved user may try to access another user's document.

**Mitigation:** The backend verifies the authenticated user's identity and checks document ownership or active sharing permission before allowing access.

**Testing:** Attempt to access a document using an account that does not own the document and has not received sharing permission. The request should be rejected.

### Threat 2: Access After Revocation

**Risk:** A previously authorized user may try to access a document after the owner revokes permission.

**Mitigation:** The backend checks the current sharing status when processing document access requests.

**Testing:** Share a document with a second account, revoke access from the owner account, and try viewing and downloading it again from the second account. Both requests should be rejected.

### Threat 3: Unauthorized Sharing or Deletion

**Risk:** A user may attempt to share or delete another user's document.

**Mitigation:** The backend verifies document ownership before allowing sharing, revocation, or deletion operations.

**Testing:** Log in using a second account and attempt these operations on another user's document. The backend should reject them.

### Threat 4: Document Tampering

**Risk:** A document may be modified after being uploaded.

**Mitigation:** TrustVault calculates a SHA-256 hash when a document is uploaded and compares it with the stored hash during integrity verification.

**Testing:** Verify an unchanged document, then modify a test copy and verify again. The modified file should be reported as tampered.

### Threat 5: Audit Trail Modification

**Risk:** Someone may attempt to modify or delete audit records to hide document activities.

**Mitigation:** TrustVault uses previous hashes and event hashes to create a hash-linked audit trail. A database trigger prevents updates and deletes on audit records.

**Testing:** Verify the audit chain and attempt a controlled database update or delete on a test audit record. The database should reject the modification.

### Threat 6: Weak Password Storage

**Risk:** If passwords are stored as plain text, an attacker who accesses the database could read them.

**Mitigation:** TrustVault uses bcrypt password hashing rather than storing plain-text passwords.

**Testing:** Register a test account and inspect the stored password value. It should be a bcrypt hash, not the original password.

### Threat 7: Unauthorized API Requests

**Risk:** An attacker may call backend APIs directly without valid authentication.

**Mitigation:** Protected backend routes use JWT authentication middleware.

**Testing:** Send requests without a token or with an invalid token. Protected endpoints should reject them.

## 4. Security Design Principles

- Documents are private by default.
- Authorization is enforced on the backend.
- Sharing permissions are checked for every document access request.
- Revoked users cannot access documents through protected application routes.
- Passwords are hashed using bcrypt.
- Document integrity is checked using SHA-256.
- Audit events are linked using cryptographic hashes.
- Sensitive configuration values are stored in environment variables.

## 5. Known Limitations

- Older audit records created before timestamp consistency was implemented may not verify successfully.
- The current audit verification result is PARTIALLY VERIFIED. This must not be interpreted as proof that every historical event is valid.
- Security testing should be repeated against the deployed application before final submission.

## 6. Conclusion

TrustVault is designed to protect document confidentiality, enforce owner-controlled sharing, prevent unauthorized access, detect document modifications, and maintain a tamper-evident audit trail. Security controls are enforced by the backend rather than relying only on frontend interface restrictions.