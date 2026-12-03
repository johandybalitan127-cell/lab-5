require('dotenv').config();

const app = require('./app');

const puerto = Number(process.env.PORT) || 3000;

app.listen(puerto, () => {
  console.log(`Servidor disponible en http://localhost:${puerto}`);
  console.log(`Documentación Swagger en http://localhost:${puerto}/api-docs`);
});
