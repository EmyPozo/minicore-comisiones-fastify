// Arma la aplicación Fastify: base de datos -> Modelos -> Controladores -> Rutas -> Vistas.
const path = require('node:path');
const Fastify = require('fastify');

const { abrirBaseDeDatos } = require('./config/database');
const { cargarDatosSemilla } = require('./database/datosSemilla');

const { crearVendedorModel } = require('./models/vendedorModel');
const { crearVentaModel } = require('./models/ventaModel');
const { crearReglaModel } = require('./models/reglaModel');
const { crearComisionModel } = require('./models/comisionModel');

const { crearInicioController } = require('./controllers/inicioController');
const { crearComisionController } = require('./controllers/comisionController');
const { crearVendedorController } = require('./controllers/vendedorController');
const { crearVentaController } = require('./controllers/ventaController');
const { crearReglaController } = require('./controllers/reglaController');

const { registrarRutas } = require('./routes');

/**
 * Crea la app. En las pruebas se usa { dbPath: ':memory:' } para no tocar el archivo real.
 */
async function construirApp({ dbPath, logger = false } = {}) {
  const app = Fastify({ logger });

  // 1. Base de datos (+ datos de ejemplo si está vacía)
  const db = abrirBaseDeDatos(dbPath);
  cargarDatosSemilla(db);
  app.addHook('onClose', async () => db.close());

  // 2. Modelos
  const vendedorModel = crearVendedorModel(db);
  const ventaModel = crearVentaModel(db);
  const reglaModel = crearReglaModel(db);
  const comisionModel = crearComisionModel({ vendedorModel, ventaModel, reglaModel });
  const modelos = { vendedorModel, ventaModel, reglaModel, comisionModel };

  // 3. Plugins: formularios, archivos estáticos (CSS, Bootstrap local) y vistas EJS
  await app.register(require('@fastify/formbody'));
  await app.register(require('@fastify/static'), {
    root: path.join(__dirname, '..', 'public'),
    prefix: '/public/'
  });
  await app.register(require('@fastify/static'), {
    root: path.join(__dirname, '..', 'node_modules', 'bootstrap', 'dist'),
    prefix: '/vendor/bootstrap/',
    decorateReply: false
  });
  await app.register(require('@fastify/view'), {
    engine: { ejs: require('ejs') },
    root: path.join(__dirname, 'views'),
    defaultContext: {
      dinero: (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }
  });

  // 4. Controladores y rutas
  registrarRutas(app, {
    inicio: crearInicioController(modelos),
    comision: crearComisionController(modelos),
    vendedor: crearVendedorController(modelos),
    venta: crearVentaController(modelos),
    regla: crearReglaController(modelos)
  });

  // 5. Página 404
  app.setNotFoundHandler((request, reply) => {
    reply.code(404).view('404.ejs', { titulo: 'No encontrado', paginaActiva: '' });
  });

  return app;
}

module.exports = { construirApp };
