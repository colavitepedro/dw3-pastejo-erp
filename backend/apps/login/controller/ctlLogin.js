const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../../../database/databaseconfig');

async function Login(req, res, next) {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
      return res.status(400).json({ status: 'erro', message: 'Informe usuário e senha.' });
    }
    const result = await pool.query(
      'SELECT usuarioid, username, password_hash FROM usuarios WHERE username = $1 AND removido = FALSE',
      [username.trim()]
    );
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ status: 'erro', message: 'Usuário ou senha inválidos.' });
    }
    const token = jwt.sign(
      { sub: String(user.usuarioid), username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
    );
    return res.json({ status: 'ok', token, usuario: { id: user.usuarioid, username: user.username } });
  } catch (error) { return next(error); }
}

module.exports = { Login };
