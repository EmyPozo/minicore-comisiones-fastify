// RUTAS: une cada URL con la función del controlador que la atiende.
// (Los formularios HTML solo envían GET y POST, por eso eliminar usa POST .../eliminar)
function registrarRutas(app, c) {
  app.get('/', c.inicio.inicio);

  // Mini-core
  app.get('/comisiones', c.comision.mostrar);
  app.get('/api/comisiones', c.comision.api);

  // Vendedores
  app.get('/vendedores', c.vendedor.listar);
  app.post('/vendedores', c.vendedor.crear);
  app.post('/vendedores/:id/eliminar', c.vendedor.eliminar);

  // Ventas
  app.get('/ventas', c.venta.listar);
  app.post('/ventas', c.venta.crear);
  app.post('/ventas/:id/eliminar', c.venta.eliminar);

  // Reglas
  app.get('/reglas', c.regla.listar);
  app.post('/reglas', c.regla.crear);
  app.post('/reglas/:id/eliminar', c.regla.eliminar);
}

module.exports = { registrarRutas };
