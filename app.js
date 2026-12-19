const express = require('express');
const loggerMiddleware = require('./middlewares/loggerMiddleware');
const { notFoundHandler, errorHandler } = require('./middlewares/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const solicitudesRoutes = require('./routes/solicitudesRoutes');

const app = express();

app.use(express.json());
app.use(loggerMiddleware);

app.use('/auth', authRoutes);
app.use('/solicitudes', solicitudesRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
