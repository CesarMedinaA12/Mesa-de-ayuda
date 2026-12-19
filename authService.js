const jwt = require('jsonwebtoken');
const config = require('../config/env');
const AppError = require('../utils/AppError');

function login(payload) {
  if (!config.jwtSecret || !config.testUser || !config.testPassword) {
    throw new AppError(
      500,
      'Configuración de autenticación incompleta. Define JWT_SECRET, TEST_USER y TEST_PASSWORD en el entorno.'
    );
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AppError(400, 'El cuerpo de la petición debe ser un objeto JSON válido.');
  }

  const { usuario, password } = payload;

  if (
    typeof usuario !== 'string' ||
    usuario.trim().length === 0 ||
    typeof password !== 'string' ||
    password.length === 0
  ) {
    throw new AppError(400, 'Debe proporcionar "usuario" y "password" no vacíos.');
  }

  if (usuario !== config.testUser || password !== config.testPassword) {
    throw new AppError(401, 'Credenciales de prueba inválidas.');
  }

  const token = jwt.sign({ usuario }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });

  return {
    token,
    tipo: 'Bearer',
    expiraEn: config.jwtExpiresIn,
  };
}

module.exports = {
  login,
};
