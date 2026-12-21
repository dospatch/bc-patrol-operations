require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');

const required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missing = required.filter(key => !process.env[key]);
if (missing.length) {
  console.error(`Database migration not run. Missing environment keys: ${missing.join(', ')}`);
  process.exit(1);
}

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: 'utf8mb4',
    multipleStatements: true,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined
  });

  try {
    const migrationPath = path.join(__dirname, '..', 'database', 'migrations', '001_create_patrol_tables.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    await connection.query(sql);
    console.log('BC Patrol Operations schema migration completed. Only bc_patrol_* tables were targeted.');
  } finally {
    await connection.end();
  }
}

main().catch(error => {
  console.error('BC Patrol Operations schema migration failed:', error.message);
  process.exit(1);
});
