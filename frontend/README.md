# TrustVault – Frontend

TrustVault is a secure document-sharing platform. This folder contains the frontend application, built using React.js and Vite.

## Overview

The frontend provides an interface for users to manage their private documents, share files with other registered users, control permissions, and monitor document security.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Building the user interface |
| Vite | Frontend development and build tool |
| JavaScript | Application functionality |
| CSS | Styling and layout |
| Lucide React | Icons |
| Fetch API | Communicating with backend APIs |

## Features

- User registration and login.
- Dashboard displaying document information.
- Upload private documents.
- View and download documents.
- Share documents with other users.
- Choose View Only or View + Download permissions.
- Revoke document access.
- View documents shared by other users.
- Document integrity verification.
- Audit Trail and Security Center.
- Responsive navigation and document management interface.

## Project Structure

```text
frontend/
|
|-- public/
|
|-- src/
|   |-- assets/
|   |-- App.jsx
|   |-- main.jsx
|   |-- index.css
|
|-- index.html
|-- package.json
|-- package-lock.json
|-- vite.config.js
```

## Prerequisites

Install the following before running the frontend:

- Node.js
- npm

## Installation

Open a terminal inside the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

## Environment Configuration

Create a `.env` file inside the frontend folder and configure the backend API URL:

```env
VITE_API_URL=http://127.0.0.1:5000/api
```

For deployment, configure `VITE_API_URL` with the deployed backend API URL.

Do not commit private credentials or secret keys to GitHub.

## Run the Application

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## Build for Production

Run:

```bash
npm run build
```

Vite generates the production build inside the `dist` folder.

To preview the production build locally:

```bash
npm run preview
```

## Backend Integration

The frontend communicates with the TrustVault Express.js backend through REST APIs.

The backend handles:

- Authentication and authorization.
- Document uploads and storage.
- Document viewing and downloading.
- Sharing and permission management.
- Access revocation.
- Audit logging and verification.

## Deployment

The frontend is deployed using Render as a static site.

Build command:

```bash
npm install && npm run build
```

Publish directory:

```text
dist
```

Live Application:

https://trustvault-frontend-z3oh.onrender.com

## Security Note

Security-sensitive operations are enforced by the backend. Frontend controls are not treated as a substitute for server-side authorization.

## Related Documentation

- Main project documentation: [README.md](../README.md)
- AI assistance and prompts: [PROMPTS.md](../PROMPTS.md)
- Threat model and mitigations: [THREATS.md](../THREATS.md)

## Author

**Kinkiri Sandhya**

Computer Science and Engineering  
Sanskrithi School of Engineering

## GitHub Repository

[TrustVault – GitHub Repository](https://github.com/kinkirisandhya2005-pixel/TrustVault)
