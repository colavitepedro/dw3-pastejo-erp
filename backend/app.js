const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { pool } = require('./database/databaseconfig');
const { initializeDatabase } = require('./database/init');
const router = require('./routes/router');

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '32kb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: true, legacyHeaders: false }));
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.WEB_ORIGIN || 'http://localhost:40100');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.get('/health', async (req, res) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch { res.status(503).json({ status: 'erro', database: 'unavailable' }); }
});
app.use('/', router);
app.use((req, res) => res.status(404).json({ status: 'erro', message: 'Rota não encontrada.' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === '23503') return res.status(400).json({ status: 'erro', message: 'Referência inválida: confira o pasto, piquete ou animal selecionado.' });
  if (error.code === '23514' || error.code === '22P02' || error.code === '22007') return res.status(400).json({ status: 'erro', message: 'Os dados informados não respeitam o formato ou as regras do cadastro.' });
  console.error(error.message);
  return res.status(500).json({ status: 'erro', message: 'Erro interno ao processar a solicitação.' });
});

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET deve ter ao menos 32 caracteres.');
  await initializeDatabase();
  const port = Number(process.env.API_PORT || 40000);
  const server = app.listen(port, '0.0.0.0', () => console.log(`API disponível na porta ${port}.`));
  const shutdown = () => server.close(async () => { await pool.end(); process.exit(0); });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
if (require.main === module) start().catch((error) => { console.error(error.message); process.exit(1); });
module.exports = app;
