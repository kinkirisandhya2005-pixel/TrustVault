
console.log("🔥 TRUSTVAULT DOCUMENTS ROUTER LOADED 🔥");

const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const authenticateToken = require("../middleware/auth");
const upload = require("../middleware/upload");
const pool = require("../db");
const supabase = require("../supabase");

const router = express.Router();

const STORAGE_BUCKET = "trustvault-documents";
const UPLOAD_DIR = path.resolve(__dirname, "..", "uploads");

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// ============================================
// 1. STABLE JSON
// ============================================

function stableStringify(value) {
    if (value instanceof Date) {
        return JSON.stringify(value.toISOString());
    }

    if (value === null || typeof value !== "object") {
        return JSON.stringify(value);
    }

    if (Array.isArray(value)) {
        return `[${value.map(stableStringify).join(",")}]`;
    }

    const keys = Object.keys(value).sort();

    return `{${keys.map(key =>
        `${JSON.stringify(key)}:${stableStringify(value[key])}`
    ).join(",")}}`;
}

// ============================================
// 2. SUPABASE STORAGE HELPERS
// ============================================

function createSafeFileName(originalName) {
    const baseName = path.basename(originalName || "document");

    return baseName
        .replace(/[^\w.\-() ]/g, "_")
        .trim()
        .replace(/\s+/g, "_") || "document";
}

function validateStoragePath(storagePath, ownerId) {
    if (
        typeof storagePath !== "string" ||
        !storagePath.trim()
    ) {
        throw new Error("Document storage path is invalid");
    }

    const parts = storagePath.split("/");

    if (
        parts.length < 2 ||
        parts[0] !== String(ownerId) ||
        parts.some(part => !part || part === "." || part === "..") ||
        storagePath.includes("\\")
    ) {
        throw new Error("Invalid document storage path");
    }

    return storagePath;
}

async function uploadToSupabase(
    objectPath,
    fileBuffer,
    contentType
) {
    const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(objectPath, fileBuffer, {
            contentType: contentType || "application/octet-stream",
            upsert: false
        });

    if (error) {
        throw new Error(`Supabase upload failed: ${error.message}`);
    }

    return data;
}

async function downloadFromSupabase(storagePath, ownerId) {
    const safePath = validateStoragePath(storagePath, ownerId);

    const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .download(safePath);

    if (error || !data) {
        throw new Error(
            `Could not retrieve document from private storage: ${
                error?.message || "File not found"
            }`
        );
    }

    return Buffer.from(await data.arrayBuffer());
}

async function removeFromSupabase(objectPath) {
    if (!objectPath) return;

    const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([objectPath]);

    if (error) {
        console.error("SUPABASE FILE CLEANUP ERROR:", error.message);
    }
}

function removeTemporaryFile(filePath) {
    if (filePath && fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch (error) {
            console.error("TEMP FILE CLEANUP ERROR:", error.message);
        }
    }
}

function setDocumentHeaders(res, document, disposition) {
    const safeName = encodeURIComponent(document.file_name)
        .replace(/['()]/g, character =>
            `%${character.charCodeAt(0).toString(16).toUpperCase()}`
        );

    res.setHeader(
        "Content-Type",
        document.file_type || "application/octet-stream"
    );

    res.setHeader(
        "Content-Disposition",
        `${disposition}; filename*=UTF-8''${safeName}`
    );
}

// ============================================
// 3. AUDIT LOG HELPER
// ============================================

async function createAuditLog(
    actorId,
    documentId,
    action,
    details = {},
    existingClient = null
) {
    const ownsClient = !existingClient;
    const client = existingClient || await pool.connect();

    try {
        if (ownsClient) {
            await client.query("BEGIN");
        }

        await client.query(
            "SELECT pg_advisory_xact_lock($1)",
            [20261208]
        );

        const previousResult = await client.query(
            `SELECT event_hash
             FROM public.audit_events
             ORDER BY id DESC
             LIMIT 1`
        );

        const previousHash = previousResult.rows.length
            ? previousResult.rows[0].event_hash
            : "GENESIS";

        const timestamp = new Date().toISOString();

        const auditData = {
            actorId: String(actorId),
            documentId: String(documentId),
            action,
            details,
            timestamp,
            previousHash
        };

        const eventHash = crypto
            .createHash("sha256")
            .update(stableStringify(auditData))
            .digest("hex");

        await client.query(
            `INSERT INTO public.audit_events
            (
                actor_id,
                document_id,
                action,
                details,
                previous_hash,
                event_hash,
                created_at,
                event_timestamp
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
                actorId,
                documentId,
                action,
                JSON.stringify(details),
                previousHash,
                eventHash,
                timestamp,
                timestamp
            ]
        );

        if (ownsClient) {
            await client.query("COMMIT");
        }

        console.log("AUDIT EVENT:", action);
        console.log("AUDIT HASH:", eventHash);

    } catch (error) {
        if (ownsClient) {
            await client.query("ROLLBACK");
        }

        console.error("AUDIT ERROR:", error.message);
        throw error;

    } finally {
        if (ownsClient) {
            client.release();
        }
    }
}

// ============================================
// 4. DATABASE CHECK
// ============================================

router.get("/db-check", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                current_database() AS database_name,
                current_schema() AS schema_name
        `);

        return res.json({
            success: true,
            database: result.rows[0]
        });

    } catch (error) {
        console.error("DB CHECK ERROR:", error.message);

        return res.status(500).json({
            success: false,
            message: "Database check failed"
        });
    }
});

// ============================================
// 5. TEST ROUTE
// ============================================

router.get("/test", authenticateToken, (req, res) => {
    return res.json({
        success: true,
        message: "TrustVault document API is working",
        userId: req.user.userId
    });
});

// ============================================
// 6. GET MY DOCUMENTS
// ============================================

router.get("/", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                id,
                file_name,
                file_type,
                file_size,
                created_at
             FROM public.documents
             WHERE owner_id = $1
             AND deleted_at IS NULL
             ORDER BY created_at DESC`,
            [req.user.userId]
        );

        return res.json({
            success: true,
            documents: result.rows
        });

    } catch (error) {
        console.error("GET DOCUMENTS ERROR:", error.message);

        return res.status(500).json({
            success: false,
            message: "Could not fetch documents"
        });
    }
});

// ============================================
// 7. SHARED DOCUMENTS
// ============================================

router.get("/shared", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                d.id,
                d.file_name,
                d.file_type,
                d.file_size,
                d.created_at,
                u.email AS owner_email,
                s.permission,
                s.created_at AS shared_at
             FROM public.shares s
             JOIN public.documents d
                ON d.id = s.document_id
             JOIN public.users u
                ON u.id = d.owner_id
             WHERE s.shared_with = $1
             AND s.revoked_at IS NULL
             AND d.deleted_at IS NULL
             ORDER BY s.created_at DESC`,
            [req.user.userId]
        );

        return res.json({
            success: true,
            documents: result.rows
        });

    } catch (error) {
        console.error("SHARED DOCUMENTS ERROR:", error.message);

        return res.status(500).json({
            success: false,
            message: "Could not fetch shared documents"
        });
    }
});

// ============================================
// 8. VIEW DOCUMENT
// ============================================

router.get("/view/:id", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                d.id,
                d.owner_id,
                d.file_name,
                d.storage_path,
                d.file_type,
                d.file_size
             FROM public.documents d
             WHERE d.id = $1
             AND d.deleted_at IS NULL
             AND (
                d.owner_id = $2
                OR EXISTS (
                    SELECT 1
                    FROM public.shares s
                    WHERE s.document_id = d.id
                    AND s.shared_with = $2
                    AND s.revoked_at IS NULL
                    AND s.permission IN ('view', 'download')
                )
             )`,
            [req.params.id, req.user.userId]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                success: false,
                message: "Document not found or access denied"
            });
        }

        const document = result.rows[0];

        await createAuditLog(
            req.user.userId,
            document.id,
            "DOCUMENT_VIEWED",
            { fileName: document.file_name }
        );

        const fileBuffer = await downloadFromSupabase(
            document.storage_path,
            document.owner_id
        );

        setDocumentHeaders(res, document, "inline");

        return res.send(fileBuffer);

    } catch (error) {
        console.error("VIEW DOCUMENT ERROR:", error.message);

        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: "Could not view document"
            });
        }
    }
});

// ============================================
// 9. DOWNLOAD DOCUMENT
// ============================================

router.get("/download/:id", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                d.id,
                d.owner_id,
                d.file_name,
                d.storage_path,
                d.file_type
             FROM public.documents d
             WHERE d.id = $1
             AND d.deleted_at IS NULL
             AND (
                d.owner_id = $2
                OR EXISTS (
                    SELECT 1
                    FROM public.shares s
                    WHERE s.document_id = d.id
                    AND s.shared_with = $2
                    AND s.revoked_at IS NULL
                    AND s.permission = 'download'
                )
             )`,
            [req.params.id, req.user.userId]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                success: false,
                message: "Document not found or download access denied"
            });
        }

        const document = result.rows[0];

        await createAuditLog(
            req.user.userId,
            document.id,
            "DOCUMENT_DOWNLOADED",
            { fileName: document.file_name }
        );

        const fileBuffer = await downloadFromSupabase(
            document.storage_path,
            document.owner_id
        );

        setDocumentHeaders(res, document, "attachment");

        return res.send(fileBuffer);

    } catch (error) {
        console.error("DOWNLOAD DOCUMENT ERROR:", error.message);

        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: "Could not download document"
            });
        }
    }
});

// ============================================
// 10. UPLOAD DOCUMENT WITH SHA-256 HASH
// ============================================

router.post(
    "/upload",
    authenticateToken,
    upload.single("document"),
    async (req, res) => {
        let client;
        let uploadedObjectPath = null;
        let transactionStarted = false;
        let uploadCommitted = false;

        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a document"
                });
            }

            const fileBuffer = fs.readFileSync(req.file.path);

            const fileHash = crypto
                .createHash("sha256")
                .update(fileBuffer)
                .digest("hex");

            const safeFileName = createSafeFileName(
                req.file.originalname
            );

            uploadedObjectPath =
                `${req.user.userId}/${crypto.randomUUID()}-${safeFileName}`;

            await uploadToSupabase(
                uploadedObjectPath,
                fileBuffer,
                req.file.mimetype
            );

            client = await pool.connect();

            await client.query("BEGIN");
            transactionStarted = true;

            const documentResult = await client.query(
                `INSERT INTO public.documents
                (
                    owner_id,
                    file_name,
                    file_type,
                    file_size,
                    storage_path,
                    file_hash
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING
                    id,
                    owner_id,
                    file_name,
                    file_type,
                    file_size,
                    file_hash,
                    created_at`,
                [
                    req.user.userId,
                    req.file.originalname,
                    req.file.mimetype,
                    req.file.size,
                    uploadedObjectPath,
                    fileHash
                ]
            );

            const document = documentResult.rows[0];

            await createAuditLog(
                req.user.userId,
                document.id,
                "DOCUMENT_UPLOADED",
                {
                    fileName: document.file_name,
                    fileHash
                },
                client
            );

            await client.query("COMMIT");
            transactionStarted = false;
            uploadCommitted = true;

            return res.status(201).json({
                success: true,
                message: "Document uploaded successfully",
                document
            });

        } catch (error) {
            if (client && transactionStarted) {
                try {
                    await client.query("ROLLBACK");
                } catch (rollbackError) {
                    console.error(
                        "UPLOAD ROLLBACK ERROR:",
                        rollbackError.message
                    );
                }
            }

            if (uploadedObjectPath && !uploadCommitted) {
                await removeFromSupabase(uploadedObjectPath);
            }

            console.error("UPLOAD ERROR:", error.message);

            return res.status(500).json({
                success: false,
                message: "Could not upload document"
            });

        } finally {
            if (client) {
                client.release();
            }

            if (req.file?.path) {
                removeTemporaryFile(req.file.path);
            }
        }
    }
);

// ============================================
// 11. VERIFY DOCUMENT INTEGRITY
// ============================================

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

    if (!response.ok || !data.success) {
      setMessage(data.message || "Document verification failed.");
      return;
    }

    setMessage(
      data.verified
        ? `VERIFIED: ${data.fileName} — Document integrity is valid.`
        : `TAMPERED: ${data.fileName} — Document has been modified.`
    );

  } catch (error) {
    console.error("Verification error:", error);
    setMessage("Could not verify document integrity.");
  }
}

// ============================================
// 12. SHARE DOCUMENT
// ============================================

router.post("/share/:id", authenticateToken, async (req, res) => {
    let client;

    try {
        const { email, permission } = req.body;

        const normalizedEmail =
            typeof email === "string"
                ? email.trim().toLowerCase()
                : "";

        const sharedBy = req.user.userId;

        if (
            !normalizedEmail ||
            !["view", "download"].includes(permission)
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid email and permission are required"
            });
        }

        client = await pool.connect();

        await client.query("BEGIN");

        const document = await client.query(
            `SELECT id
             FROM public.documents
             WHERE id = $1
             AND owner_id = $2
             AND deleted_at IS NULL
             FOR UPDATE`,
            [req.params.id, sharedBy]
        );

        if (!document.rows.length) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                success: false,
                message: "Document not found or access denied"
            });
        }

        const user = await client.query(
            `SELECT id
             FROM public.users
             WHERE LOWER(email) = $1`,
            [normalizedEmail]
        );

        if (!user.rows.length) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                success: false,
                message: "Recipient user not found"
            });
        }

        const recipientId = user.rows[0].id;

        if (String(recipientId) === String(sharedBy)) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                success: false,
                message: "You cannot share a document with yourself"
            });
        }

        await client.query(
            `INSERT INTO public.shares
            (
                document_id,
                shared_by,
                shared_with,
                permission
            )
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (document_id, shared_with)
            DO UPDATE SET
                shared_by = EXCLUDED.shared_by,
                permission = EXCLUDED.permission,
                revoked_at = NULL`,
            [
                req.params.id,
                sharedBy,
                recipientId,
                permission
            ]
        );

        await createAuditLog(
            sharedBy,
            req.params.id,
            "DOCUMENT_SHARED",
            {
                email: normalizedEmail,
                permission
            },
            client
        );

        await client.query("COMMIT");

        return res.json({
            success: true,
            message: "Document shared successfully"
        });

    } catch (error) {
        if (client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("SHARE ROLLBACK ERROR:", rollbackError.message);
            }
        }

        console.error("SHARE ERROR:", error.message);

        return res.status(500).json({
            success: false,
            message: "Could not share document"
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});


// ============================================
// 13. REVOKE ACCESS
// ============================================

router.post("/revoke/:id", authenticateToken, async (req, res) => {
    let client;

    try {
        client = await pool.connect();

        await client.query("BEGIN");

        // FIRST: Verify that the logged-in user owns the document
        const document = await client.query(
            `SELECT id
             FROM public.documents
             WHERE id = $1
             AND owner_id = $2
             AND deleted_at IS NULL
             FOR UPDATE`,
            [req.params.id, req.user.userId]
        );

        if (!document.rows.length) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                success: false,
                message: "Document not found or access denied"
            });
        }

        // SECOND: Validate recipient email
        const normalizedEmail =
            typeof req.body?.email === "string"
                ? req.body.email.trim().toLowerCase()
                : "";

        if (!normalizedEmail) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                success: false,
                message: "Recipient email is required"
            });
        }

        // THIRD: Find recipient
        const user = await client.query(
            `SELECT id
             FROM public.users
             WHERE LOWER(email) = $1`,
            [normalizedEmail]
        );

        if (!user.rows.length) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                success: false,
                message: "Recipient user not found"
            });
        }

        // FOURTH: Revoke active sharing
        const revoke = await client.query(
            `UPDATE public.shares
             SET revoked_at = NOW()
             WHERE document_id = $1
             AND shared_with = $2
             AND revoked_at IS NULL
             RETURNING id`,
            [req.params.id, user.rows[0].id]
        );

        if (!revoke.rows.length) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                success: false,
                message: "Active share not found"
            });
        }

        // FIFTH: Record audit event
        await createAuditLog(
            req.user.userId,
            req.params.id,
            "DOCUMENT_ACCESS_REVOKED",
            { email: normalizedEmail },
            client
        );

        await client.query("COMMIT");

        return res.json({
            success: true,
            message: "Document access revoked successfully"
        });

    } catch (error) {
        if (client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "REVOKE ROLLBACK ERROR:",
                    rollbackError.message
                );
            }
        }

        console.error("REVOKE ERROR:", error.message);

        return res.status(500).json({
            success: false,
            message: "Could not revoke document access"
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});


// ============================================
// 18. ROUTE LIST
// ============================================

console.log("DOCUMENT ROUTER MOUNTED:");

console.log(
    router.stack
        .filter(layer => layer.route)
        .map(layer => ({
            path: layer.route.path,
            methods: layer.route.methods
        }))
);

module.exports = router;
