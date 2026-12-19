require('dotenv').config();

const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  testUser: process.env.TEST_USER || 'admin_prueba',
  testPassword: process.env.TEST_PASSWORD || 'clave_1234',
};

module.exports = config;
