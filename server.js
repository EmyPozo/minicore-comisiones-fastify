// Punto de entrada: npm start
const { construirApp } = require('./src/app');

const PUERTO = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0'; // 0.0.0.0 para que funcione en Render

construirApp({ logger: true })
  .then((app) => app.listen({ port: PUERTO, host: HOST }))
  .then(() => console.log(`Servidor listo en http://localhost:${PUERTO}`))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
