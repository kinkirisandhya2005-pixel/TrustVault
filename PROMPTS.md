# TrustVault – AI Prompts, Development Process and Problem-Solving

## 1. AI Tool Used

**AI Tool: ChatGPT (OpenAI)**

I used ChatGPT as an AI development assistant during the development of TrustVault.

ChatGPT helped me understand the problem statement, plan the application, learn technologies, generate and improve code, debug errors, understand security concepts, and prepare project documentation.

I used AI assistance as a development and learning tool. I reviewed the suggested code, integrated it into my project, configured the services, and tested the application.

## 2. How AI Helped Me Build TrustVault

I used ChatGPT for the following activities:

### A. Understanding the Problem Statement
- Asked ChatGPT to explain the Snovasys challenge problem statement in simple words.
- Understood the importance of secure document sharing, access control, revocation, and audit trails.
- Asked how to make TrustVault different from ordinary document-sharing applications.
- Learned why private document storage and backend authorization are important.

### B. Frontend Development
- Used ChatGPT to understand React.js and Vite.
- Requested help with React components and dashboard design.
- Developed the Dashboard, My Documents, Shared With Me, Upload Document, Audit Trail, Security Center, and Settings sections.
- Asked for help implementing document upload, view, download, sharing, and revocation interfaces.
- Used ChatGPT to identify and fix frontend errors.

### C. Backend Development
- Used ChatGPT to understand Node.js and Express.js.
- Requested assistance with backend routes and API implementation.
- Implemented authentication middleware and document-related operations.
- Worked on ownership checks and permission validation.
- Fixed API errors by sharing code, terminal output, and browser console errors.

### D. Database and Supabase Integration
- Asked ChatGPT how to connect the Node.js backend with Supabase PostgreSQL.
- Learned how to configure environment variables and database connections.
- Used Supabase PostgreSQL to store user, document, sharing, and audit information.
- Used Supabase Storage for uploaded document files.
- Fixed database connection, SQL query, and column-related errors with AI assistance.

### E. Security Implementation
- Learned about JWT authentication and bcrypt password hashing.
- Implemented SHA-256 document integrity checking.
- Worked on permission-based document sharing.
- Implemented access revocation checks.
- Developed a hash-linked audit trail using previous hashes and event hashes.
- Added database protection against audit-event updates and deletions.

### F. Testing and Debugging
- Asked ChatGPT how to test APIs and application workflows.
- Investigated frontend and backend connection problems.
- Tested document upload, viewing, downloading, sharing, and revocation.
- Tested document integrity by comparing hashes before and after modifying a test file.
- Used error messages and logs to identify and correct implementation problems.

### G. GitHub and Deployment
- Used ChatGPT for Git and GitHub instructions.
- Pushed project changes to GitHub.
- Learned how to deploy the backend and frontend using Render.
- Configured deployment settings and environment variables.
- Investigated deployment errors and checked the deployed application.

### H. Documentation and Presentation
- Used ChatGPT to prepare the project description and submission summary.
- Asked for explanations of the technologies and languages used.
- Prepared the threat model and AI prompt documentation.
- Used AI assistance to explain the project architecture and security features in simple language.

## 3. Representative Prompts Used

The following are representative examples of the types of questions and instructions I gave ChatGPT during development. They are paraphrased examples, not a verbatim transcript.

1. Explain the TrustVault problem statement in simple words.
2. Explain how to develop this project step by step.
3. Which programming languages and technologies should be used?
4. Why should I use Supabase for this project?
5. Give me the complete React code with the required changes.
6. Help me connect my React frontend with my Node.js backend.
7. How can I upload documents and store them securely?
8. How can I allow users to share documents with view-only and download permissions?
9. How can I revoke document access immediately?
10. How can I ensure that only the document owner can share or revoke access?
11. Explain JWT authentication and bcrypt password hashing.
12. How can I implement SHA-256 document integrity verification?
13. How can I create a tamper-evident audit trail?
14. Help me fix the Supabase database connection and SQL errors.
15. Help me identify and fix errors using the terminal output and browser console.
16. How can I test document sharing and revocation using two accounts?
17. How can I deploy my frontend and backend using Render?
18. Help me prepare THREATS.md and PROMPTS.md for the challenge.

## 4. Problems Faced and How I Solved Them

During development, I faced several technical problems. I used error messages, testing, documentation, and ChatGPT guidance to understand and resolve them.

### Problem 1: Frontend and Backend Connection

**Problem:** The React frontend could not communicate correctly with the Express backend.

**Solution:**
- Checked the backend API URL in the frontend.
- Checked whether the backend server was running.
- Corrected the CORS configuration.
- Tested the API connection again.

### Problem 2: Supabase Database Connection

**Problem:** The backend faced database connection and SQL errors.

**Solution:**
- Checked the Supabase PostgreSQL connection string.
- Configured the required environment variables.
- Checked database table names and column names.
- Corrected SQL queries and database configuration.
- Verified the database connection through the backend.

### Problem 3: Document Upload and Storage

**Problem:** Document uploads and database storage did not work correctly at first.

**Solution:**
- Checked the upload middleware and file handling.
- Corrected database column references.
- Integrated Supabase Storage with the backend.
- Configured the document bucket as private.
- Tested document uploads and access again.

### Problem 4: Document Sharing and Permissions

**Problem:** Sharing documents with different permissions required correct database and backend handling.

**Solution:**
- Corrected the sharing table and conflict-handling logic.
- Added recipient and document-owner checks.
- Implemented View Only and View + Download permissions.
- Tested sharing using separate user accounts.

### Problem 5: Immediate Access Revocation

**Problem:** A user who previously received a shared document should not continue accessing it after the owner revokes permission.

**Solution:**
- Updated the backend to check the current sharing status.
- Added revoked-access checks to document access operations.
- Tested the shared document using the recipient account after revocation.

### Problem 6: Document Integrity Verification

**Problem:** I needed a way to identify whether an uploaded document had been modified.

**Solution:**
- Generated a SHA-256 hash when the document was uploaded.
- Stored the original hash in the database.
- Recalculated the hash during verification.
- Compared the original and current hashes.
- Tested the verification process using an intentionally modified test file.

### Problem 7: Audit Trail Verification

**Problem:** Some older audit records did not verify correctly because of earlier timestamp and hash-consistency issues.

**Solution:**
- Investigated how audit event timestamps were stored.
- Corrected the timestamp handling for newly created events.
- Used previous hashes and event hashes to link audit records.
- Added database protection against audit-event updates and deletions.
- Reviewed the audit verification results.

**Current limitation:** The Security Center has shown a PARTIALLY VERIFIED status because some legacy records still require review. I have not claimed that the entire historical audit chain is fully verified.

### Problem 8: Deployment Issues

**Problem:** The application needed separate frontend and backend deployment configuration.

**Solution:**
- Pushed the project to GitHub.
- Configured the backend service on Render.
- Configured the frontend as a static site on Render.
- Set the required environment variables.
- Checked deployment logs and tested the deployed application.

### Problem 9: Incorrect AI-Generated Code Placement

**Problem:** During development, an AI-generated suggestion mixed frontend verification logic with backend route code. The frontend and backend have different responsibilities, so placing the frontend logic inside the Express backend route file was incorrect.

**How I identified it:**
- Reviewed the suggested code and checked where it belonged in the project.
- Identified that frontend API handling should remain in the React application.
- Identified that authentication, document retrieval, and SHA-256 verification must be handled by the backend.

**How I corrected it:**
- Kept the frontend verification request in the React application.
- Kept the document authorization and integrity-verification logic in the Express backend.
- Tested the API response and document verification workflow again.

**What I learned:** AI-generated code should not be copied blindly. I need to understand the project structure, review suggestions, identify mistakes, and test the final implementation.

## 5. My Contribution to the Project

Although I used ChatGPT for development assistance, I actively worked on building and configuring TrustVault.

My contributions included:

- Created and organized the project files and folder structure.
- Set up the React frontend using Vite.
- Set up the Node.js and Express backend.
- Configured Supabase PostgreSQL and Storage.
- Integrated frontend API calls with backend routes.
- Integrated authentication and document-management workflows.
- Worked on sharing permissions and access revocation.
- Implemented and tested document integrity verification.
- Worked on the audit trail and its verification.
- Debugged issues by checking terminal output, browser console errors, and application behavior.
- Integrated code suggestions and tested the application.
- Managed the GitHub repository and deployed the application using Render.
- Prepared project documentation.

**AI assistance disclosure:** ChatGPT contributed to coding suggestions, explanations, debugging, and documentation. I used those suggestions while developing and testing the application. I do not claim that every line of code was written independently without AI assistance.

## 6. Development Timeline

TrustVault was developed iteratively during December 2026.

| Development Activity | Approximate Period |
|---|---|
| Frontend setup using React and Vite | December 7 |
| Backend setup using Node.js and Express | December 7 |
| Supabase database configuration | December 7–9 |
| Document upload, view, and download | December 8–10 |
| Document sharing and permissions | December 8–10 |
| Access revocation and ownership checks | December 9–10 |
| SHA-256 integrity verification | December 9–10 |
| Audit trail implementation and debugging | December 8–10 |
| GitHub repository management | December 10 |
| Render deployment and testing | December 10 |
| Threat model and AI documentation | December 10 |

**Time spent:** Exact hours for each activity were not separately recorded. The dates above represent the approximate development period, not measured working hours.

## 7. Learning Outcomes

Through this project, I gained practical experience in:

- React.js and Vite frontend development.
- Node.js and Express.js backend development.
- REST API integration.
- PostgreSQL database management using Supabase.
- Supabase Storage integration.
- JWT authentication and bcrypt password hashing.
- Document sharing and access-control mechanisms.
- SHA-256 file integrity verification.
- Hash-linked audit trail concepts.
- Debugging and testing web applications.
- Git, GitHub, and Render deployment.
- Using AI tools responsibly during software development.

## 8. Conclusion

ChatGPT was an important AI development assistant during the creation of TrustVault. It helped me understand unfamiliar concepts, work through coding problems, debug errors, and improve my implementation.

However, building the project also required my own effort in configuring the environment, integrating the components, reviewing code, testing features, and resolving issues.

This project helped me understand how to develop a full-stack application with a focus on secure document management, controlled sharing, access revocation, document integrity, and auditability.