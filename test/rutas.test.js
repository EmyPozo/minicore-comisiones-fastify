// Pruebas de las rutas (Controlador + Vista) usando una base en memoria.
const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { construirApp } = require('../src/app');

let app;
beforeEach(async () => { app = await construirApp({ dbPath: ':memory:' }); });
afterEach(async () => { await app.close(); });

const form = (datos) => ({
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  payload: new URLSearchParams(datos).toString()
});

test('las páginas principales responden 200', async () => {
  for (const url of ['/', '/comisiones', '/vendedores', '/ventas', '/reglas']) {
    const res = await app.inject({ method: 'GET', url });
    assert.equal(res.statusCode, 200, url);
  }
});

test('Bootstrap se sirve localmente', async () => {
  const res = await app.inject({ method: 'GET', url: '/vendor/bootstrap/css/bootstrap.min.css' });
  assert.equal(res.statusCode, 200);
});

test('ruta inexistente devuelve 404', async () => {
  const res = await app.inject({ method: 'GET', url: '/no-existe' });
  assert.equal(res.statusCode, 404);
});

test('API: noviembre 2026 con los datos de ejemplo', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/comisiones?fechaInicio=2026-11-01&fechaFin=2026-11-30' });
  const datos = res.json();
  assert.equal(res.statusCode, 200);
  assert.equal(datos.totalVentas, 8350);
  assert.equal(datos.totalComisiones, 1047.5);

  const porNombre = Object.fromEntries(datos.comisiones.map((c) => [c.vendedor, c]));
  assert.equal(porNombre['Lucía Andrade'].comision, 795);   // 5300 x 15%
  assert.equal(porNombre['Ana Torres'].comision, 220);      // 2200 x 10%
  assert.equal(porNombre['Carlos Mena'].comision, 32.5);    // 650 x 5%
  assert.equal(porNombre['Diego Salazar'].comision, 0);     // 200, sin regla
});

test('API: diciembre 2026 cambia el resultado (el filtro funciona)', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/comisiones?fechaInicio=2026-12-01&fechaFin=2026-12-31' });
  const porNombre = Object.fromEntries(res.json().comisiones.map((c) => [c.vendedor, c]));
  assert.equal(porNombre['Carlos Mena'].comision, 250);     // 2500 x 10%
  assert.equal(porNombre['Ana Torres'].comision, 96);       // 1200 x 8%
  assert.equal(porNombre['Lucía Andrade'].comision, 30);    // 600 x 5%
});

test('API: las fechas límite se incluyen en el filtro', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/comisiones?fechaInicio=2026-11-15&fechaFin=2026-11-15' });
  const ana = res.json().comisiones.find((c) => c.vendedor === 'Ana Torres');
  assert.equal(ana.totalVendido, 800);
});

test('API: rango inválido devuelve 400', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/comisiones?fechaInicio=2026-12-01&fechaFin=2026-11-01' });
  assert.equal(res.statusCode, 400);
});

test('vista de comisiones muestra la tabla con el resultado', async () => {
  const res = await app.inject({ method: 'GET', url: '/comisiones?fechaInicio=2026-11-01&fechaFin=2026-11-30' });
  assert.match(res.body, /id="tablaComisiones"/);
  assert.match(res.body, /\$1,047\.50/);
});

test('vista de comisiones muestra el error si el rango está mal', async () => {
  const res = await app.inject({ method: 'GET', url: '/comisiones?fechaInicio=2026-12-01&fechaFin=2026-11-01' });
  assert.equal(res.statusCode, 400);
  assert.match(res.body, /no puede ser mayor/);
});

test('crear venta nueva cambia la comisión', async () => {
  // Diego tiene 200 en noviembre; con 400 más llega a 600 -> Básica 5% = 30
  let res = await app.inject({ method: 'POST', url: '/ventas', ...form({ vendedorId: 4, fecha: '2026-11-20', monto: 400 }) });
  assert.equal(res.statusCode, 302);

  res = await app.inject({ method: 'GET', url: '/api/comisiones?fechaInicio=2026-11-01&fechaFin=2026-11-30' });
  const diego = res.json().comisiones.find((c) => c.vendedor === 'Diego Salazar');
  assert.equal(diego.comision, 30);
});

test('no deja guardar una venta con monto 0', async () => {
  const res = await app.inject({ method: 'POST', url: '/ventas', ...form({ vendedorId: 1, fecha: '2026-11-20', monto: 0 }) });
  assert.match(res.headers.location, /error=/);
});

test('crear y eliminar un vendedor', async () => {
  let res = await app.inject({ method: 'POST', url: '/vendedores', ...form({ nombre: 'Pedro Prueba' }) });
  assert.match(res.headers.location, /ok=/);

  res = await app.inject({ method: 'GET', url: '/vendedores' });
  assert.match(res.body, /Pedro Prueba/);

  res = await app.inject({ method: 'POST', url: '/vendedores/5/eliminar' });
  assert.match(res.headers.location, /ok=/);
});

test('crear regla nueva y no permitir porcentaje mayor a 100', async () => {
  let res = await app.inject({ method: 'POST', url: '/reglas', ...form({ nombre: 'Platino', montoMinimo: 3000, porcentaje: 12 }) });
  assert.match(res.headers.location, /ok=/);

  res = await app.inject({ method: 'POST', url: '/reglas', ...form({ nombre: 'Mala', montoMinimo: 100, porcentaje: 150 }) });
  assert.match(res.headers.location, /error=/);
});
