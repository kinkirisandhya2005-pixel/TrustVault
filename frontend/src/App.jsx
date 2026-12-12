
import { useState, useEffect } from "react";
import {
  ShieldCheck, LayoutDashboard, Files, Share2, UploadCloud,
  History, Settings, Search, Bell, LockKeyhole, FileText,
  Users, ShieldAlert, ArrowUpRight, File, CheckCircle,
  LogOut, Fingerprint, Shield, Globe, Plus, Sparkles,
  Clock3, FolderOpen, Activity, Eye, Download, X, Trash2
} from "lucide-react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

function App() {
  const [active, setActive] = useState("Dashboard");
  const [documents, setDocuments] = useState([]);
  const [sharedDocuments, setSharedDocuments] = useState([]);
  const [sharedLoading, setSharedLoading] = useState(false);
  const [sharedError, setSharedError] = useState("");

  const [auditEvents, setAuditEvents] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState("");

  const [securityData, setSecurityData] = useState(null);
  const [securityLoading, setSecurityLoading] = useState(false);
  const [securityError, setSecurityError] = useState("");

  const [file, setFile] = useState(null);
  const [docName, setDocName] = useState("");
  const [message, setMessage] = useState("");

  // DOCUMENT SHARING STATE
  const [shareDocument, setShareDocument] = useState(null);
  const [shareEmail, setShareEmail] = useState("");
  const [sharePermission, setSharePermission] = useState("view");
  const [shareMessage, setShareMessage] = useState("");
  const [shareLoading, setShareLoading] = useState(false);
  const [revokeLoading, setRevokeLoading] = useState(false);
  const [revokeMessage, setRevokeMessage] = useState("");

  // AUTHENTICATION STATE
  const [authMode, setAuthMode] = useState("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(null);

  // FETCH MY DOCUMENTS
  async function fetchDocuments() {
    try {
      const token = localStorage.getItem("trustvault_token");
      if (!token) return;

      const response = await fetch(`${API_URL}/documents`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Fetch documents error:", data.message);
        return;
      }

      setDocuments(data.documents || []);
    } catch (error) {
      console.error("Could not fetch documents:", error);
    }
  }

  // FETCH SHARED DOCUMENTS
  async function fetchSharedDocuments() {
    try {
      setSharedLoading(true);
      setSharedError("");

      const token = localStorage.getItem("trustvault_token");

      if (!token) {
        setSharedDocuments([]);
        setSharedError("Please log in again.");
        return;
      }

      const response = await fetch(`${API_URL}/documents/shared`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        setSharedError(data.message || "Could not load shared documents.");
        return;
      }

      setSharedDocuments(data.documents || []);
    } catch (error) {
      console.error("Shared documents error:", error);
      setSharedError("Could not connect to the backend.");
    } finally {
      setSharedLoading(false);
    }
  }

  // FETCH AUDIT EVENTS
  async function fetchAuditEvents() {
    try {
      setAuditLoading(true);
      setAuditError("");

      const token = localStorage.getItem("trustvault_token");

      if (!token) {
        setAuditEvents([]);
        setAuditError("Please log in again.");
        return;
      }

      const response = await fetch(`${API_URL}/documents/audit`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        setAuditError(data.message || "Could not load audit events.");
        return;
      }

      setAuditEvents(data.auditLogs || []);
    } catch (error) {
      console.error("Audit Trail error:", error);
      setAuditError("Could not connect to the backend.");
    } finally {
      setAuditLoading(false);
    }
  }

  // FETCH SECURITY VERIFICATION
  async function fetchSecurityStatus() {
    try {
      setSecurityLoading(true);
      setSecurityError("");

      const token = localStorage.getItem("trustvault_token");

      if (!token) {
        setSecurityData(null);
        setSecurityError("Please log in again.");
        return;
      }

      const response = await fetch(`${API_URL}/documents/verify-audit`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        setSecurityError(data.message || "Could not verify audit records.");
        return;
      }

      setSecurityData(data);
    } catch (error) {
      console.error("Security verification error:", error);
      setSecurityError("Could not connect to the backend.");
    } finally {
      setSecurityLoading(false);
    }
  }

  useEffect(() => {
    if (isLoggedIn) {
      fetchDocuments();
      fetchSharedDocuments();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (isLoggedIn && active === "Audit Trail") {
      fetchAuditEvents();
    }
  }, [isLoggedIn, active]);

  useEffect(() => {
    if (isLoggedIn && active === "Security Center") {
      fetchSecurityStatus();
    }
  }, [isLoggedIn, active]);

  // LOGIN AND REGISTRATION
  async function handleAuth(event) {
    event.preventDefault();
    setAuthMessage("Please wait...");

    const endpoint = authMode === "login" ? "login" : "register";

    const body = authMode === "login"
      ? { email: authEmail, password: authPassword }
      : {
          name: authName,
          email: authEmail,
          password: authPassword
        };

    try {
      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthMessage(data.message || "Authentication failed");
        return;
      }

      if (authMode === "register") {
        setAuthMessage("Registration successful! Please log in.");
        setAuthMode("login");
        setAuthPassword("");
        return;
      }

      localStorage.setItem("trustvault_token", data.token);
      setCurrentUser(data.user);
      setIsLoggedIn(true);
      setAuthMessage("");
      setAuthPassword("");
    } catch {
      setAuthMessage(
        "Cannot connect to backend. Check whether the server is running."
      );
    }
  }

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem("trustvault_token");

    setCurrentUser(null);
    setIsLoggedIn(false);
    setAuthEmail("");
    setAuthPassword("");
    setAuthName("");
    setDocuments([]);
    setSharedDocuments([]);
    setSharedError("");
    setAuditEvents([]);
    setAuditError("");
    setSecurityData(null);
    setSecurityError("");
    setSecurityLoading(false);
    setShareDocument(null);
    setShareEmail("");
    setSharePermission("view");
    setShareMessage("");
    setShareLoading(false);
    setRevokeLoading(false);
    setRevokeMessage("");
    setActive("Dashboard");
  }

  // LOGIN SCREEN
  if (!isLoggedIn) {
    return (
      <div className="auth-screen">
        <style>{`
          .auth-screen {
            min-height: 100vh;
            background: #071411;
            color: #f0fdf7;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 25px;
            font-family: 'DM Sans', sans-serif;
          }
          .auth-container {
            width: 100%;
            max-width: 1100px;
            min-height: 630px;
            display: grid;
            grid-template-columns: 1fr .9fr;
            background: #0c1c18;
            border: 1px solid rgba(110,231,183,.15);
            border-radius: 25px;
            overflow: hidden;
            box-shadow: 0 30px 100px rgba(0,0,0,.4);
          }
          .auth-visual {
            padding: 50px;
            background:
              radial-gradient(ellipse at 20% 15%,rgba(16,185,129,.22),transparent 45%),
              radial-gradient(ellipse at 90% 90%,rgba(20,184,166,.15),transparent 40%),
              #0b211b;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .auth-brand { display:flex; align-items:center; gap:13px; }
          .auth-brand-icon {
            width:45px; height:45px; border-radius:14px;
            background:linear-gradient(135deg,#10b981,#0d9488);
            display:grid; place-items:center;
          }
          .auth-brand h2 { margin:0; font-size:22px; }
          .auth-brand span {
            display:block; font-size:9px; letter-spacing:2px;
            color:#86bba6; margin-top:3px;
          }
          .auth-hero { margin-top:45px; }
          .auth-tag {
            display:inline-flex; align-items:center; gap:8px;
            padding:9px 13px; color:#6ee7b7;
            border:1px solid rgba(110,231,183,.2);
            border-radius:30px; background:rgba(16,185,129,.08);
            font-size:11px; letter-spacing:1px; font-weight:700;
          }
          .auth-hero h1 {
            font-size:clamp(34px,4vw,49px); line-height:1.2;
            letter-spacing:-2px; margin:25px 0 17px;
          }
          .auth-hero h1 span { color:#34d399; }
          .auth-hero p { color:#9ab8ab; line-height:1.8; font-size:14px; }
          .auth-illustration {
            width:190px; height:155px; border-radius:25px;
            margin:30px auto; border:1px solid rgba(110,231,183,.25);
            background:rgba(16,185,129,.1);
            display:grid; place-items:center; color:#6ee7b7;
          }
          .auth-features { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; }
          .auth-feature { border-top:1px solid rgba(110,231,183,.2); padding-top:14px; }
          .auth-feature strong {
            display:block; font-size:11px; color:#d1fae5; margin-top:8px;
          }
          .auth-feature span { font-size:10px; color:#83a99a; }
          .auth-form-side {
            padding:50px; display:flex; flex-direction:column;
            justify-content:center; background:#0c1a17;
          }
          .auth-form-top {
            text-align:right; color:#799b8e; font-size:12px; margin-bottom:45px;
          }
          .auth-form-top span { color:#34d399; font-weight:700; }
          .auth-form-side h2 { font-size:31px; letter-spacing:-1px; margin:0 0 9px; }
          .auth-form-subtitle {
            color:#88a69a; font-size:13px; line-height:1.7; margin-bottom:25px;
          }
          .auth-form { display:flex; flex-direction:column; gap:12px; }
          .auth-form label {
            color:#c2d8cd; font-size:12px; font-weight:600; margin-top:5px;
          }
          .auth-input {
            box-sizing:border-box; width:100%; padding:14px 15px;
            border-radius:10px; border:1px solid #29463b;
            background:#10251e; color:#ecfdf5; outline:none; font-size:13px;
          }
          .auth-input::placeholder { color:#668579; }
          .auth-input:focus {
            border-color:#34d399; box-shadow:0 0 0 3px rgba(52,211,153,.1);
          }
          .auth-submit {
            margin-top:15px; width:100%; padding:15px;
            border:none; border-radius:10px; color:#04251a;
            background:linear-gradient(100deg,#34d399,#2dd4bf);
            font-size:14px; font-weight:800; cursor:pointer;
          }
          .auth-message { font-size:12px; color:#fca5a5; line-height:1.5; }
          .auth-switch { text-align:center; color:#89a99a; font-size:12px; margin-top:24px; }
          .auth-switch button {
            border:none; background:none; color:#34d399;
            font-weight:700; cursor:pointer; font-size:12px;
          }
          .auth-footer {
            border-top:1px solid #1e382e; padding-top:19px; margin-top:35px;
            color:#668579; font-size:10px; display:flex; justify-content:space-between;
          }
          @media(max-width:800px) {
            .auth-container { grid-template-columns:1fr; max-width:500px; }
            .auth-visual { padding:30px; }
            .auth-form-side { padding:35px 30px; }
            .auth-hero h1 { font-size:34px; }
            .auth-form-top { margin-bottom:25px; }
          }
        `}</style>

        <div className="auth-container">
          <section className="auth-visual">
            <div className="auth-brand">
              <div className="auth-brand-icon">
                <ShieldCheck size={26} />
              </div>
              <div>
                <h2>TrustVault</h2>
                <span>SECURE DOCUMENT MANAGEMENT</span>
              </div>
            </div>

            <div className="auth-hero">
              <div className="auth-tag">
                <ShieldCheck size={14} />
                YOUR DIGITAL SECURITY PARTNER
              </div>

              <h1>
                Your documents.<br />
                Your control.<br />
                <span>Your trust.</span>
              </h1>

              <p>
                Keep your important files protected in one secure workspace.
                Share with confidence. Stay in control.
              </p>

              <div className="auth-illustration">
                <Shield size={95} strokeWidth={1.1} />
              </div>

              <div className="auth-features">
                <div className="auth-feature">
                  <LockKeyhole size={19} color="#34d399" />
                  <strong>Private</strong>
                  <span>File protection</span>
                </div>
                <div className="auth-feature">
                  <Fingerprint size={19} color="#34d399" />
                  <strong>Controlled</strong>
                  <span>Access management</span>
                </div>
                <div className="auth-feature">
                  <Globe size={19} color="#34d399" />
                  <strong>Reliable</strong>
                  <span>Secure workspace</span>
                </div>
              </div>
            </div>

            <div style={{ color: "#668579", fontSize: "10px" }}>
              TRUSTVAULT © 2026 · SECURITY STARTS WITH TRUST
            </div>
          </section>

          <section className="auth-form-side">
            <div className="auth-form-top">
              Secure access <span>● Protected</span>
            </div>

            <h2>
              {authMode === "login" ? "Welcome back." : "Create account."}
            </h2>

            <p className="auth-form-subtitle">
              {authMode === "login"
                ? "Enter your credentials to access your secure workspace."
                : "Create your account to start managing your documents."}
            </p>

            <form className="auth-form" onSubmit={handleAuth}>
              {authMode === "register" && (
                <>
                  <label>FULL NAME</label>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="Enter your full name"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    required
                  />
                </>
              )}

              <label>EMAIL ADDRESS</label>
              <input
                className="auth-input"
                type="email"
                placeholder="name@example.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
              />

              <label>PASSWORD</label>
              <input
                className="auth-input"
                type="password"
                placeholder="Enter your password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                minLength={8}
                required
              />

              {authMessage && (
                <p
                  className="auth-message"
                  role="status"
                  style={{
                    color: authMessage.includes("successful")
                      ? "#6ee7b7"
                      : undefined
                  }}
                >
                  {authMessage}
                </p>
              )}

              <button className="auth-submit" type="submit">
                {authMode === "login"
                  ? "Access Secure Workspace →"
                  : "Create Secure Account →"}
              </button>
            </form>

            <div className="auth-switch">
              {authMode === "login"
                ? "New to TrustVault? "
                : "Already have an account? "}
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === "login" ? "register" : "login");
                  setAuthMessage("");
                  setAuthPassword("");
                }}
              >
                {authMode === "login" ? "Create an account" : "Login"}
              </button>
            </div>

            <div className="auth-footer">
              <span>© 2026 TrustVault</span>
              <span><LockKeyhole size={11} /> Secure access</span>
            </div>
          </section>
        </div>
      </div>
    );
  }

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Documents", icon: Files },
    { name: "Shared With Me", icon: Share2 },
    { name: "Upload Document", icon: UploadCloud },
    { name: "Audit Trail", icon: History },
    { name: "Security Center", icon: ShieldAlert },
    { name: "Settings", icon: Settings }
  ];

  const userName = currentUser?.name || "User";

  // UPLOAD DOCUMENT
  async function handleUpload(event) {
    event.preventDefault();

    if (!file) {
      setMessage("Please select a file first.");
      return;
    }

    try {
      setMessage("Uploading document...");

      const token = localStorage.getItem("trustvault_token");
      const formData = new FormData();
      formData.append("document", file);

      const response = await fetch(`${API_URL}/documents/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Document upload failed.");
        return;
      }

      await fetchDocuments();

      setFile(null);
      setDocName("");
      setMessage("Document uploaded successfully!");

      event.target.reset();
      setActive("My Documents");
      fetchAuditEvents();
    } catch (error) {
      console.error("Upload error:", error);
      setMessage("Could not connect to the backend.");
    }
  }

  // SHARE DOCUMENT
  async function handleShareDocument(event) {
    event.preventDefault();

    if (!shareDocument || !shareEmail.trim()) {
      setShareMessage("Please enter the recipient email.");
      return;
    }

    if (
      shareEmail.trim().toLowerCase() ===
      currentUser?.email?.toLowerCase()
    ) {
      setShareMessage("You cannot share a document with your own account.");
      return;
    }

    try {
      setShareLoading(true);
      setShareMessage("Sharing document...");

      const token = localStorage.getItem("trustvault_token");

      const response = await fetch(
        `${API_URL}/documents/share/${shareDocument.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            email: shareEmail.trim(),
            permission: sharePermission
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setShareMessage(data.message || "Could not share document.");
        return;
      }

      setShareMessage("Document shared successfully!");
      await fetchDocuments();
    } catch (error) {
      console.error("Share error:", error);
      setShareMessage("Could not connect to backend.");
    } finally {
      setShareLoading(false);
    }
  }

  // REVOKE DOCUMENT ACCESS
  async function handleRevokeAccess() {
    if (!shareDocument || !shareEmail.trim()) {
      setRevokeMessage("Please enter the recipient email.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to revoke access for ${shareEmail.trim()}?`
    );

    if (!confirmed) return;

    try {
      setRevokeLoading(true);
      setRevokeMessage("Revoking access...");

      const token = localStorage.getItem("trustvault_token");

      const response = await fetch(
        `${API_URL}/documents/revoke/${shareDocument.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            email: shareEmail.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setRevokeMessage(data.message || "Could not revoke access.");
        return;
      }

      setRevokeMessage("Access revoked successfully!");
      await fetchDocuments();
      await fetchSharedDocuments();
    } catch (error) {
      console.error("Revoke access error:", error);
      setRevokeMessage("Could not connect to backend.");
    } finally {
      setRevokeLoading(false);
    }
  }

  // DELETE MY DOCUMENT
  async function handleDeleteDocument(doc) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${doc.file_name}"? This will also revoke all shared access.`
    );

    if (!confirmed) return;

    try {
      setMessage("Deleting document...");

      const token = localStorage.getItem("trustvault_token");

      const response = await fetch(
        `${API_URL}/documents/delete/${doc.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not delete document.");
        return;
      }

      setMessage("Document deleted successfully.");

      await fetchDocuments();
      await fetchSharedDocuments();
      await fetchAuditEvents();
    } catch (error) {
      console.error("Delete document error:", error);
      setMessage("Could not connect to backend.");
    }
  }

  // OPEN SHARE FORM
  function openShareForm(doc) {
    setShareDocument(doc);
    setShareEmail("");
    setSharePermission("view");
    setShareMessage("");
    setRevokeMessage("");
  }

  // CLOSE SHARE FORM
  function closeShareForm() {
    if (shareLoading || revokeLoading) return;

    setShareDocument(null);
    setShareEmail("");
    setSharePermission("view");
    setShareMessage("");
    setRevokeMessage("");
  }

  // VIEW MY DOCUMENT
  async function handleViewDocument(doc) {
    const token = localStorage.getItem("trustvault_token");

    if (!token) {
      setMessage("Please log in again.");
      return;
    }

    const newTab = window.open("about:blank", "_blank");

    try {
      setMessage("");

      const response = await fetch(
        `${API_URL}/documents/download/${doc.id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (!response.ok) {
        let errorMessage = "Unable to open document.";

        try {
          const data = await response.json();
          errorMessage = data.message || errorMessage;
        } catch {
          // Keep default error.
        }

        if (newTab) newTab.close();
        setMessage(errorMessage);
        return;
      }

      const blob = await response.blob();
      const fileURL = URL.createObjectURL(blob);

      if (newTab) {
        newTab.location.href = fileURL;
        setTimeout(() => URL.revokeObjectURL(fileURL), 60000);
      } else {
        URL.revokeObjectURL(fileURL);
        setMessage("Please allow pop-ups to view documents.");
      }
    } catch (error) {
      if (newTab) newTab.close();
      console.error("Document viewing error:", error);
      setMessage("Something went wrong while opening the document.");
    }
  }

  // DOWNLOAD MY DOCUMENT
  async function handleDownloadDocument(doc) {
    const token = localStorage.getItem("trustvault_token");

    if (!token) {
      setMessage("Please log in again.");
      return;
    }

    try {
      setMessage("");

      const response = await fetch(
        `${API_URL}/documents/download/${doc.id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (!response.ok) {
        let errorMessage = "Download failed.";

        try {
          const data = await response.json();
          errorMessage = data.message || errorMessage;
        } catch {
          // Keep default error.
        }

        setMessage(errorMessage);
        return;
      }

      const blob = await response.blob();
      const fileURL = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileURL;
      link.download = doc.file_name || "document";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(fileURL), 60000);
    } catch (error) {
      console.error("Download error:", error);
      setMessage("Could not download the document.");
    }
  }

  // VERIFY DOCUMENT INTEGRITY
  async function handleVerifyDocument(doc) {
    const token = localStorage.getItem("trustvault_token");

    if (!token) {
      setMessage("Please log in again.");
      return;
    }

    try {
      setMessage("Verifying document integrity...");

      const response = await fetch(
        `${API_URL}/documents/verify/${doc.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Document verification failed.");
        return;
      }

      setMessage(
        `${data.fileName}: ${data.status} — ${data.message}`
      );

    } catch (error) {
      console.error("Verification error:", error);
      setMessage("Could not verify document integrity.");
    }
  }

  // VIEW SHARED DOCUMENT
  async function handleViewSharedDocument(doc) {
    const token = localStorage.getItem("trustvault_token");

    if (!token) {
      setSharedError("Please log in again.");
      return;
    }

    const newTab = window.open("about:blank", "_blank");

    try {
      setSharedError("");

      const response = await fetch(
        `${API_URL}/documents/view/${doc.id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (!response.ok) {
        let errorMessage = "Unable to open document.";

        try {
          const data = await response.json();
          errorMessage = data.message || errorMessage;
        } catch {
          // Keep default error.
        }

        if (newTab) newTab.close();
        setSharedError(errorMessage);
        return;
      }

      const blob = await response.blob();
      const fileURL = URL.createObjectURL(blob);

      if (newTab) {
        newTab.location.href = fileURL;
        setTimeout(() => URL.revokeObjectURL(fileURL), 60000);
      } else {
        URL.revokeObjectURL(fileURL);
        setSharedError("Please allow pop-ups to view documents.");
      }
    } catch (error) {
      if (newTab) newTab.close();
      console.error("Document viewing error:", error);
      setSharedError("Something went wrong while opening the document.");
    }
  }

  // DOWNLOAD SHARED DOCUMENT
  async function handleDownloadSharedDocument(doc) {
    const token = localStorage.getItem("trustvault_token");

    if (!token) {
      setSharedError("Please log in again.");
      return;
    }

    try {
      setSharedError("");

      const response = await fetch(
        `${API_URL}/documents/download/${doc.id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (!response.ok) {
        let errorMessage = "Download failed.";

        try {
          const data = await response.json();
          errorMessage = data.message || errorMessage;
        } catch {
          // Keep default error.
        }

        setSharedError(errorMessage);
        return;
      }

      const blob = await response.blob();
      const fileURL = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileURL;
      link.download = doc.file_name || "document";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(fileURL), 60000);
    } catch (error) {
      console.error("Download error:", error);
      setSharedError("Could not download the document.");
    }
  }

  // MY DOCUMENTS PAGE
  function renderDocumentsPage() {
    return (
      <div className="feature-panel">
        <div className="feature-heading">
          <div className="feature-icon">
            <Files size={28} />
          </div>

          <div>
            <h2>My Documents</h2>
            <p>Manage the documents in your workspace.</p>
          </div>

          <button
            className="upload-button"
            onClick={() => {
              setMessage("");
              setActive("Upload Document");
            }}
          >
            <UploadCloud size={18} /> Upload New
          </button>
        </div>

        {message && (
          <p className="upload-message" role="status">
            {message}
          </p>
        )}

        {/* SHARE DOCUMENT FORM */}
        {shareDocument && (
          <div
            style={{
              background: "#0c1c18",
              border: "1px solid #29463b",
              borderRadius: "14px",
              padding: "24px",
              marginBottom: "24px",
              color: "#ecfdf5"
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                marginBottom: "18px"
              }}
            >
              <h3 style={{ margin: 0 }}>Manage Document Access</h3>

              <button
                type="button"
                onClick={closeShareForm}
                disabled={shareLoading || revokeLoading}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#ecfdf5",
                  cursor: "pointer"
                }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ color: "#9ab8ab", fontSize: "13px" }}>
              Document: {shareDocument.file_name}
            </p>

            <form onSubmit={handleShareDocument}>
              <label style={{ display: "block", marginBottom: "8px" }}>
                Recipient email address
              </label>

              <input
                type="email"
                value={shareEmail}
                onChange={(e) => {
                  setShareEmail(e.target.value);
                  setShareMessage("");
                  setRevokeMessage("");
                }}
                placeholder="Enter recipient email"
                required
                style={{
                  boxSizing: "border-box",
                  width: "100%",
                  padding: "13px",
                  borderRadius: "9px",
                  border: "1px solid #29463b",
                  background: "#10251e",
                  color: "#ecfdf5",
                  outline: "none",
                  marginBottom: "16px"
                }}
              />

              <label style={{ display: "block", marginBottom: "8px" }}>
                Access permission
              </label>

              <select
                value={sharePermission}
                onChange={(e) => setSharePermission(e.target.value)}
                style={{
                  width: "100%",
                  padding: "13px",
                  borderRadius: "9px",
                  border: "1px solid #29463b",
                  background: "#10251e",
                  color: "#ecfdf5",
                  outline: "none",
                  marginBottom: "16px"
                }}
              >
                <option value="view">View Only</option>
                <option value="download">View + Download</option>
              </select>

              {shareMessage && (
                <p role="status" style={{ fontSize: "13px" }}>
                  {shareMessage}
                </p>
              )}

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginTop: "5px"
                }}
              >
                <button
                  type="submit"
                  className="upload-button"
                  disabled={shareLoading || revokeLoading}
                >
                  <Share2 size={16} />
                  {shareLoading ? "Sharing..." : "Share Document"}
                </button>

                <button
                  type="button"
                  className="upload-button"
                  onClick={handleRevokeAccess}
                  disabled={shareLoading || revokeLoading}
                  style={{
                    background: "#7f1d1d",
                    border: "1px solid #b91c1c",
                    color: "#fff"
                  }}
                >
                  <ShieldAlert size={16} />
                  {revokeLoading ? "Revoking..." : "Revoke Access"}
                </button>

                <button
                  type="button"
                  className="upload-button"
                  onClick={closeShareForm}
                  disabled={shareLoading || revokeLoading}
                  style={{
                    background: "transparent",
                    border: "1px solid #49665a",
                    color: "#d1fae5"
                  }}
                >
                  Close
                </button>
              </div>

              {revokeMessage && (
                <p role="status" style={{ marginTop: "14px", fontSize: "13px" }}>
                  {revokeMessage}
                </p>
              )}
            </form>
          </div>
        )}

        {/* DOCUMENT LIST */}
        {documents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Files size={28} />
            </div>
            <h3>No documents found</h3>
            <p>Upload a document to see it in your workspace.</p>
            <button
              className="secondary-button"
              onClick={() => setActive("Upload Document")}
            >
              <Plus size={16} /> Upload your first document
            </button>
          </div>
        ) : (
          <div className="document-list">
            {documents.map((doc) => (
              <div
                className="document-row"
                key={doc.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  padding: "18px",
                  marginBottom: "12px"
                }}
              >
                <div className="document-file-icon">
                  <File size={23} />
                </div>

                <div
                  className="document-info"
                  style={{
                    flex: "1 1 220px",
                    minWidth: "0",
                    overflowWrap: "anywhere"
                  }}
                >
                  <strong>{doc.file_name}</strong>
                  <span>
                    {doc.file_type || "Document"} ·{" "}
                    {(Number(doc.file_size) / 1024).toFixed(2)} KB ·{" "}
                    {doc.created_at
                      ? new Date(doc.created_at).toLocaleDateString()
                      : "Date unavailable"}
                  </span>
                </div>

                <span className="document-private">
                  <LockKeyhole size={14} /> Private
                </span>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px",
                    alignItems: "center",
                    width: "100%"
                  }}
                >
                  <button
                    type="button"
                    className="upload-button"
                    onClick={() => handleViewDocument(doc)}
                  >
                    <Eye size={16} /> View
                  </button>

                  <button
                    type="button"
                    className="upload-button"
                    onClick={() => handleDownloadDocument(doc)}
                  >
                    <Download size={16} /> Download
                  </button>

                  {/* VERIFY INTEGRITY BUTTON */}
                  <button
                    type="button"
                    className="upload-button"
                    onClick={() => handleVerifyDocument(doc)}
                  >
                    <ShieldCheck size={16} /> Verify Integrity
                  </button>

                  <button
                    type="button"
                    className="upload-button"
                    onClick={() => openShareForm(doc)}
                  >
                    <Share2 size={16} /> Share / Manage Access
                  </button>

                  <button
                    type="button"
                    className="upload-button"
                    onClick={() => handleDeleteDocument(doc)}
                    style={{
                      background: "#7f1d1d",
                      border: "1px solid #b91c1c",
                      color: "#fff"
                    }}
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // UPLOAD PAGE
  function renderUploadPage() {
    return (
      <div className="feature-panel">
        <div className="feature-heading">
          <div className="feature-icon">
            <UploadCloud size={28} />
          </div>
          <div>
            <h2>Upload a Document</h2>
            <p>Add a document to your private workspace.</p>
          </div>
        </div>

        <form className="upload-form" onSubmit={handleUpload}>
          <label>Document Name</label>
          <input
            type="text"
            placeholder="Enter document name"
            value={docName}
            onChange={(e) => setDocName(e.target.value)}
          />

          <label>Select Document</label>
          <input
            className="file-input"
            type="file"
            onChange={(e) => {
              setFile(e.target.files[0] || null);
              setMessage("");
            }}
          />

          {file && (
            <div className="selected-file">
              <FileText size={22} />
              <div>
                <strong>{file.name}</strong>
                <span>{(file.size / 1024).toFixed(2)} KB</span>
              </div>
            </div>
          )}

          {message && <p className="upload-message">{message}</p>}

          <button className="upload-button form-upload-button" type="submit">
            <UploadCloud size={18} /> Upload Document
          </button>
        </form>

        <div className="privacy-note">
          <LockKeyhole size={19} />
          <span>
            Documents are sent through the authenticated TrustVault backend.
            Access to shared documents is controlled by backend permissions.
          </span>
        </div>
      </div>
    );
  }

  // SHARED WITH ME PAGE
  function renderSharedPage() {
    return (
      <div className="feature-panel">
        <div className="feature-heading">
          <div className="feature-icon">
            <Share2 size={28} />
          </div>
          <div>
            <h2>Shared With Me</h2>
            <p>Documents other users have shared with your account.</p>
          </div>
          <button
            className="upload-button"
            onClick={fetchSharedDocuments}
            disabled={sharedLoading}
          >
            {sharedLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {sharedError && (
          <p className="upload-message" role="alert">
            {sharedError}
          </p>
        )}

        {sharedLoading && sharedDocuments.length === 0 ? (
          <div className="empty-state">
            <h3>Loading shared documents...</h3>
          </div>
        ) : sharedDocuments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Share2 size={28} />
            </div>
            <h3>No shared documents yet</h3>
            <p>Documents shared with you will appear here.</p>
          </div>
        ) : (
          <div className="document-list">
            {sharedDocuments.map((doc) => (
              <div className="document-row" key={doc.id}>
                <div className="document-file-icon">
                  <File size={23} />
                </div>

                <div className="document-info">
                  <strong>{doc.file_name}</strong>
                  <span>
                    {doc.file_type || "Document"} ·{" "}
                    {(Number(doc.file_size) / 1024).toFixed(2)} KB ·{" "}
                    {new Date(doc.created_at).toLocaleDateString()}
                  </span>
                  <span>
                    Shared by: {doc.shared_by_name || doc.owner_email || "User"}
                  </span>
                </div>

                <span className="document-private">
                  <LockKeyhole size={14} />
                  {doc.permission === "view"
                    ? "View access"
                    : "Download access"}
                </span>

                {doc.permission === "view" ? (
                  <button
                    type="button"
                    className="upload-button"
                    onClick={() => handleViewSharedDocument(doc)}
                  >
                    <Eye size={16} /> View Document
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="upload-button"
                      onClick={() => handleViewSharedDocument(doc)}
                    >
                      <Eye size={16} /> View Document
                    </button>

                    <button
                      type="button"
                      className="upload-button"
                      onClick={() => handleDownloadSharedDocument(doc)}
                    >
                      <Download size={16} /> Download Document
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // AUDIT TRAIL PAGE
  function renderAuditPage() {
    return (
      <div className="feature-panel">
        <div className="feature-heading">
          <div className="feature-icon">
            <History size={28} />
          </div>
          <div>
            <h2>Audit Trail</h2>
            <p>Track document activities recorded in TrustVault.</p>
          </div>
          <button
            className="upload-button"
            onClick={fetchAuditEvents}
            disabled={auditLoading}
          >
            <History size={17} />
            {auditLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="stats-grid" style={{ marginBottom: "24px" }}>
          <Stat
            icon={Activity}
            title="Total Audit Events"
            value={auditEvents.length}
            note="Recorded activities"
            tone="mint"
          />
          <Stat
            icon={ShieldCheck}
            title="Audit Status"
            value={auditError ? "Error" : "Connected"}
            note="Audit API connection"
            tone="blue"
          />
        </div>

        {auditError && (
          <p className="upload-message" role="alert">
            {auditError}
          </p>
        )}

        {auditLoading ? (
          <div className="empty-state">
            <h3>Loading audit events...</h3>
            <p>Please wait while TrustVault retrieves your activity.</p>
          </div>
        ) : auditEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <History size={28} />
            </div>
            <h3>No audit events found</h3>
            <p>Document activities will appear here when recorded.</p>
            <button className="secondary-button" onClick={fetchAuditEvents}>
              <History size={16} /> Refresh Audit Trail
            </button>
          </div>
        ) : (
          <div className="document-list">
            {auditEvents.map((event) => (
              <div
                className="document-row"
                key={event.id}
                style={{
                  alignItems: "flex-start",
                  padding: "20px",
                  flexWrap: "wrap"
                }}
              >
                <div className="document-file-icon">
                  <ShieldCheck size={23} />
                </div>

                <div
                  className="document-info"
                  style={{ minWidth: "220px", flex: 1 }}
                >
                  <strong>{event.action || "Document activity"}</strong>
                  <span>Event ID: {event.id}</span>
                  <span>
                    Date: {event.created_at
                      ? new Date(event.created_at).toLocaleString()
                      : "Not available"}
                  </span>
                  <span>
                    Document ID: {event.document_id || "Not available"}
                  </span>
                  <span>
                    Actor ID: {event.actor_id || "Not available"}
                  </span>
                  <span style={{ overflowWrap: "anywhere" }}>
                    Previous hash: {event.previous_hash || "Not available"}
                  </span>
                  <span style={{ overflowWrap: "anywhere" }}>
                    Event hash: {event.event_hash || "Not available"}
                  </span>

                  {event.details && (
                    <details style={{ marginTop: "12px" }}>
                      <summary style={{ cursor: "pointer" }}>
                        View event details
                      </summary>
                      <pre
                        style={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                          fontSize: "12px",
                          padding: "12px",
                          borderRadius: "8px",
                          background: "#10251e",
                          color: "#d1fae5",
                          marginTop: "10px"
                        }}
                      >
                        {JSON.stringify(event.details, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>

                <span className="document-private">
                  <CheckCircle size={14} /> Recorded
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // SECURITY CENTER
  function renderSecurityPage() {
    const chainVerified = securityData?.chainVerified === true;
    const status = securityData?.status || "UNKNOWN";

    return (
      <div className="feature-panel">
        <div className="feature-heading">
          <div className="feature-icon">
            <ShieldAlert size={28} />
          </div>
          <div>
            <h2>Security Center</h2>
            <p>Monitor document security and verify audit records.</p>
          </div>

          <button
            className="upload-button"
            onClick={fetchSecurityStatus}
            disabled={securityLoading}
          >
            <ShieldCheck size={17} />
            {securityLoading ? "Checking..." : "Refresh Verification"}
          </button>
        </div>

        {securityError && (
          <p className="upload-message" role="alert">
            {securityError}
          </p>
        )}

        {securityLoading && !securityData ? (
          <div className="empty-state">
            <div className="empty-icon">
              <ShieldCheck size={28} />
            </div>
            <h3>Checking security status...</h3>
            <p>Please wait while TrustVault verifies your audit records.</p>
          </div>
        ) : securityData ? (
          <>
            <div className="stats-grid" style={{ marginBottom: "24px" }}>
              <Stat
                icon={Activity}
                title="Total Audit Events"
                value={securityData.totalEvents ?? 0}
                note="Events in the audit trail"
                tone="mint"
              />

              <Stat
                icon={CheckCircle}
                title="Verified Events"
                value={securityData.verifiedEvents ?? 0}
                note="Successfully verified events"
                tone="blue"
              />

              <Stat
                icon={ShieldCheck}
                title="Chain Verification"
                value={chainVerified ? "Verified" : "Review"}
                note="Audit-chain integrity"
                tone={chainVerified ? "mint" : "amber"}
              />
            </div>

            <div
              className="document-row"
              style={{ padding: "22px", marginBottom: "20px" }}
            >
              <div className="document-file-icon">
                {chainVerified
                  ? <CheckCircle size={25} />
                  : <ShieldAlert size={25} />}
              </div>

              <div className="document-info">
                <strong>
                  Audit Chain Status: {status.replaceAll("_", " ")}
                </strong>
                <span>
                  {chainVerified
                    ? "All checked audit records passed chain verification."
                    : "Some audit records could not be fully verified. Review the status below."}
                </span>
              </div>

              <span className="document-private">
                {chainVerified ? "Verified" : "Needs review"}
              </span>
            </div>

            <div className="privacy-note">
              <LockKeyhole size={19} />
              <span>
                TrustVault uses audit hash verification to help detect changes
                to recorded activity. Older legacy records may be unverifiable
                if they do not contain the timestamp information needed for
                verification. This does not by itself mean those records were
                tampered with.
              </span>
            </div>
          </>
        ) : (
          !securityError && (
            <div className="empty-state">
              <div className="empty-icon">
                <ShieldCheck size={28} />
              </div>
              <h3>Security verification is ready</h3>
              <p>Refresh verification to check your audit records.</p>
              <button
                className="secondary-button"
                onClick={fetchSecurityStatus}
              >
                <ShieldCheck size={16} /> Verify Audit Records
              </button>
            </div>
          )
        )}
      </div>
    );
  }

  // SETTINGS PAGE
  function renderSettingsPage() {
    return (
      <div className="feature-panel">
        <div className="feature-heading">
          <div className="feature-icon">
            <Settings size={28} />
          </div>
          <div>
            <h2>Settings</h2>
            <p>Your TrustVault account information.</p>
          </div>
        </div>

        <div className="document-list">
          <div className="document-row">
            <div className="document-file-icon">
              <Users size={22} />
            </div>
            <div className="document-info">
              <strong>Account name</strong>
              <span>{currentUser?.name || "User"}</span>
            </div>
          </div>

          <div className="document-row">
            <div className="document-file-icon">
              <FileText size={22} />
            </div>
            <div className="document-info">
              <strong>Email address</strong>
              <span>{currentUser?.email || "Not available"}</span>
            </div>
          </div>

          <div className="document-row">
            <div className="document-file-icon">
              <ShieldCheck size={22} />
            </div>
            <div className="document-info">
              <strong>Account security</strong>
              <span>Authenticated TrustVault session</span>
            </div>
          </div>
        </div>

        <button
          className="upload-button"
          onClick={handleLogout}
          style={{ marginTop: "20px" }}
        >
          <LogOut size={17} /> Logout
        </button>
      </div>
    );
  }

  // DASHBOARD
  function renderDashboard() {
    return (
      <>
        <div className="dashboard-hero">
          <div className="hero-copy">
            <div className="hero-label">
              <Sparkles size={14} /> YOUR PRIVATE DIGITAL SPACE
            </div>
            <h2>
              Your files. Your rules.<br />
              Your peace of mind.
            </h2>
            <p>
              Keep your important documents organized and manage
              your workspace from one place.
            </p>
            <button
              className="hero-button"
              onClick={() => setActive("Upload Document")}
            >
              <Plus size={18} /> Add a document
            </button>
          </div>

          <div className="hero-art">
            <div className="hero-orbit orbit-one"></div>
            <div className="hero-orbit orbit-two"></div>
            <div className="hero-shield">
              <ShieldCheck size={76} strokeWidth={1.3} />
            </div>
            <div className="hero-floating-card">
              <CheckCircle size={16} />
              <span>Workspace overview</span>
            </div>
          </div>
        </div>

        <div className="dashboard-section-title">
          <div>
            <p className="section-kicker">AT A GLANCE</p>
            <h2>Workspace overview</h2>
          </div>
          <span className="overview-date">
            <Clock3 size={14} /> Connected workspace
          </span>
        </div>

        <div className="stats-grid">
          <Stat
            icon={FileText}
            title="Total Documents"
            value={documents.length}
            note="In your document library"
            tone="mint"
          />
          <Stat
            icon={Share2}
            title="Shared Documents"
            value={sharedDocuments.length}
            note="Documents shared with you"
            tone="blue"
          />
          <Stat
            icon={Users}
            title="Collaborators"
            value={new Set(sharedDocuments.map((doc) => doc.shared_by)).size}
            note="People sharing with you"
            tone="purple"
          />
          <Stat
            icon={Activity}
            title="Recent Uploads"
            value={documents.length}
            note="Documents in your library"
            tone="amber"
          />
        </div>

        <div className="quick-actions-panel">
          <div>
            <p className="section-kicker">GET THINGS DONE</p>
            <h2>Quick actions</h2>
          </div>

          <div className="quick-actions-grid">
            <button
              className="quick-action"
              onClick={() => setActive("Upload Document")}
            >
              <span className="quick-action-icon mint">
                <UploadCloud size={21} />
              </span>
              <span>
                <strong>Upload document</strong>
                <small>Add a file to your workspace</small>
              </span>
              <ArrowUpRight size={17} className="quick-arrow" />
            </button>

            <button
              className="quick-action"
              onClick={() => setActive("My Documents")}
            >
              <span className="quick-action-icon blue">
                <FolderOpen size={21} />
              </span>
              <span>
                <strong>Browse documents</strong>
                <small>View your document library</small>
              </span>
              <ArrowUpRight size={17} className="quick-arrow" />
            </button>

            <button
              className="quick-action"
              onClick={() => setActive("Audit Trail")}
            >
              <span className="quick-action-icon purple">
                <History size={21} />
              </span>
              <span>
                <strong>View audit trail</strong>
                <small>Open the activity section</small>
              </span>
              <ArrowUpRight size={17} className="quick-arrow" />
            </button>
          </div>
        </div>

        <div className="bottom-grid dashboard-bottom">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <p className="section-kicker">YOUR LIBRARY</p>
                <h2>Recent documents</h2>
                <p>Your latest uploaded documents</p>
              </div>
              <button
                className="text-button"
                onClick={() => setActive("My Documents")}
              >
                View all <ArrowUpRight size={16} />
              </button>
            </div>

            {documents.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <Files size={28} />
                </div>
                <h3>Your workspace is ready</h3>
                <p>Your uploaded documents will appear here.</p>
                <button
                  className="secondary-button"
                  onClick={() => setActive("Upload Document")}
                >
                  <Plus size={16} /> Add your first document
                </button>
              </div>
            ) : (
              <div className="document-list">
                {documents.slice(0, 4).map((doc) => (
                  <div className="document-row" key={doc.id}>
                    <div className="document-file-icon">
                      <File size={23} />
                    </div>
                    <div className="document-info">
                      <strong>{doc.file_name}</strong>
                      <span>
                        {doc.file_type || "Document"} ·{" "}
                        {(Number(doc.file_size) / 1024).toFixed(2)} KB ·{" "}
                        {new Date(doc.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="document-private">
                      <LockKeyhole size={14} /> Private
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel activity-panel">
            <p className="section-kicker">WORKSPACE STATUS</p>
            <h2>Activity & status</h2>
            <p>A quick look at the current workspace.</p>

            <div className="activity-item">
              <div className="activity-icon">
                <CheckCircle />
              </div>
              <div>
                <strong>Account signed in</strong>
                <span>Welcome, {userName}</span>
              </div>
            </div>

            <div className="activity-item">
              <div className="activity-icon">
                <Files />
              </div>
              <div>
                <strong>Document library</strong>
                <span>{documents.length} document(s) found</span>
              </div>
            </div>

            <div className="activity-item">
              <div className="activity-icon">
                <History />
              </div>
              <div>
                <strong>Audit trail</strong>
                <span>{auditEvents.length} event(s) recorded</span>
              </div>
            </div>

            <div className="workspace-note">
              <LockKeyhole size={17} />
              <span>
                File sharing, access permissions, and audit verification
                are managed through TrustVault.
              </span>
            </div>
          </div>
        </div>
      </>
    );
  }

  // MAIN APPLICATION
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck />
          </div>
          <div>
            <h2>TrustVault</h2>
            <span>SECURE WORKSPACE</span>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {menu.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${active === item.name ? "active" : ""}`}
                onClick={() => {
                  setActive(item.name);
                  setMessage("");

                  if (item.name === "My Documents") fetchDocuments();
                  if (item.name === "Shared With Me") fetchSharedDocuments();
                  if (item.name === "Audit Trail") fetchAuditEvents();
                  if (item.name === "Security Center") fetchSecurityStatus();
                }}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{userName}</strong>
              <span>Personal Account</span>
            </div>
          </div>

          <button className="nav-item" onClick={handleLogout}>
            <LogOut size={19} /> Logout
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace / <strong>{active}</strong>
          </div>

          <div className="top-actions">
            <div className="search">
              <Search size={17} />
              <input placeholder="Search documents..." />
            </div>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>

            <div className="avatar">
              {userName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="content">
          {active !== "Dashboard" && (
            <div className="welcome">
              <div>
                <p className="eyebrow">TRUSTVAULT WORKSPACE</p>
                <h1>{active}</h1>
                <p className="subtitle">
                  Manage your documents from one organized workspace.
                </p>
              </div>

              {active !== "Upload Document" && active !== "Settings" && (
                <button
                  className="upload-button"
                  onClick={() => setActive("Upload Document")}
                >
                  <UploadCloud size={18} /> Upload Document
                </button>
              )}
            </div>
          )}

          {active === "Dashboard" && renderDashboard()}
          {active === "Upload Document" && renderUploadPage()}
          {active === "My Documents" && renderDocumentsPage()}
          {active === "Shared With Me" && renderSharedPage()}
          {active === "Audit Trail" && renderAuditPage()}
          {active === "Security Center" && renderSecurityPage()}
          {active === "Settings" && renderSettingsPage()}

          <footer>
            © 2026 TrustVault. Secure document management platform.
          </footer>
        </section>
      </main>
    </div>
  );
}

// DASHBOARD STAT CARD
function Stat({ icon: Icon, title, value, note, tone = "mint" }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <span className={`stat-icon ${tone}`}>
          <Icon size={20} />
        </span>
      </div>
      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );
}

export default App;
