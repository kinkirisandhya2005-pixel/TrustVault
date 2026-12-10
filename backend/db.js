
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    ssl: {
        rejectUnauthorized: false
    },

    connectionTimeoutMillis: 10000
});

// Database connected
pool.on("connect", () => {
    console.log("TrustVault database connected!");
});

// Database errors
pool.on("error", (err) => {
    console.error("DATABASE ERROR:", err.message);
});

module.exports = pool;
