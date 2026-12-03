const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./config/swagger');
const notasRoutes = require('./routes/notas.routes');
const iaRoutes = require('./routes/ia.routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use('/api/notas', notasRoutes);
app.use('/api/ia', iaRoutes);

app.use((req, res, next) => {
  const error = new Error('La ruta solicitada no existe.');
  error.statusCode = 404;
  next(error);
});

app.use(errorHandler);

module.exports = app;
