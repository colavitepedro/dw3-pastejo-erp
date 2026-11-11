const fs = require('node:fs/promises');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const { pool } = require('./databaseconfig');

async function initializeDatabase() {
  const schemaPath = path.join(__dirname, 'databaseConfig.sql');
  const schema = await fs.readFile(schemaPath, 'utf8');
  await pool.query(schema);

  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) throw new Error('Defina ADMIN_USERNAME e ADMIN_PASSWORD no .env.');
  if (password.length < 10) throw new Error('ADMIN_PASSWORD deve ter ao menos 10 caracteres.');
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO usuarios (username, password_hash) VALUES ($1, $2)
     ON CONFLICT (username) DO NOTHING`,
    [username, hash]
  );
}

module.exports = { initializeDatabase };
