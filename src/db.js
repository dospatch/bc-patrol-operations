const mysql = require('mysql2/promise');

const required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missing = required.filter(key => !process.env[key]);

const pool = missing.length ? null : mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
  queueLimit: 0,
  charset: 'utf8mb4',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined
});

function databaseConfigured() {
  return Boolean(pool);
}

async function databaseHealthcheck() {
  if (!pool) return { configured: false, missing };
  const [rows] = await pool.query('SELECT 1 AS ok');
  return { configured: true, connected: rows[0]?.ok === 1 };
}

module.exports = { pool, databaseConfigured, databaseHealthcheck };
