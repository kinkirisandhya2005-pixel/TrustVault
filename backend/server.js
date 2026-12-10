
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");
const authRoutes = require("./routes/auth");
const documentRoutes = require("./routes/documents");

// Confirm the exact documents.js file being loaded
console.log(
    "LOADED DOCUMENT ROUTER FROM:",
    require.resolve("./routes/documents")
);

const app = express();

// ============================================
// 1. MIDDLEWARE
// ============================================

// Allow local frontend and deployed Render frontend
app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://trustvault-frontend-z3oh.onrender.com"
    ],
    exposedHeaders: ["Content-Disposition"]
}));

app.use(express.json());

// Log every incoming request
app.use((req, res, next) => {
    console.log(
        "INCOMING REQUEST:",
        req.method,
        req.originalUrl
    );
    next();
});

// ============================================
// 2. DEBUG SERVER ROUTE
// ============================================

app.get("/debug-server", (req, res) => {
    console.log("DEBUG SERVER ROUTE EXECUTED");

    res.status(200).json({
        success: true,
        message: "Correct TrustVault server.js is running"
    });
});

// ============================================
// 3. AUTHENTICATION ROUTES
// ============================================

app.use("/api/auth", authRoutes);

// ============================================
// 4. DOCUMENT ROUTES
// ============================================

console.log("Mounting TrustVault document routes...");

app.use("/api/documents", documentRoutes);

console.log(
    "DOCUMENT ROUTER MOUNTED:",
    documentRoutes.stack
        .filter(layer => layer.route)
        .map(layer => ({
            path: layer.route.path,
            methods: layer.route.methods
        }))
);

// Log unmatched document routes
app.use("/api/documents", (req, res, next) => {
    console.log(
        "DOCUMENT ROUTE NOT MATCHED:",
        req.method,
        req.originalUrl
    );

    next();
});

// ============================================
// 5. HOME ROUTE
// ============================================

app.get("/", (req, res) => {
    res.send("TrustVault Backend is Running!");
});

// ============================================
// 6. HEALTH CHECK
// ============================================

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TrustVault API is working!"
    });
});

// ============================================
// 7. DATABASE CONNECTION TEST
// ============================================

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            success: true,
            message: "TrustVault database connected successfully!",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error("DATABASE TEST ERROR:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// ============================================
// 8. UNKNOWN API ROUTES
// ============================================

app.use("/api", (req, res) => {
    console.log(
        "UNKNOWN API ROUTE:",
        req.method,
        req.originalUrl
    );

    res.status(404).json({
        success: false,
        message: "API route not found."
    });
});

// ============================================
// 9. GLOBAL ERROR HANDLER
// ============================================

app.use((error, req, res, next) => {
    console.error(
        "SERVER ERROR:",
        error.stack || error.message
    );

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});

// ============================================
// 10. START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("------------------------------------");
    console.log("TrustVault Backend running");
    console.log(`URL: http://localhost:${PORT}`);
    console.log("Document routes: /api/documents");
    console.log("Audit route: /api/documents/audit");
    console.log("------------------------------------");
});
