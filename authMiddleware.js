const jwt = require('jsonwebtoken');
const config = require('../config/env');
const AppError = require('../utils/AppError');

function authMiddleware(req, res, next) {
  if (!config.jwtSecret) {
    return next(
      new AppError(500, 'JWT_SECRET no está configurado en las variables de entorno.')
    );
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'Token de autenticación ausente o con formato inválido.'));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new AppError(401, 'Token de autenticación ausente.'));
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded;
    return next();
  } catch (error) {
    return next(new AppError(401, 'Token inválido o expirado.'));
  }
}

module.exports = authMiddleware;
