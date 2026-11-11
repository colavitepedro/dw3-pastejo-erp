const jwt = require('jsonwebtoken');

function autenticaJWT(req, res, next) {
  const authorization = req.get('Authorization') || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ status: 'erro', message: 'Autenticação necessária.' });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ status: 'erro', message: 'Token inválido ou expirado. Faça login novamente.' });
  }
}

module.exports = autenticaJWT;
