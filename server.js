const app = require('./app');
const config = require('./config/env');

if (!config.jwtSecret || !config.testUser || !config.testPassword) {
  console.warn(
    'Advertencia: Define JWT_SECRET, TEST_USER y TEST_PASSWORD en tu archivo .env o en las variables de entorno antes de usar la autenticación.'
  );
}

app.listen(config.port, () => {
  console.log(`API de mesa de ayuda escuchando en http://localhost:${config.port}`);
});
