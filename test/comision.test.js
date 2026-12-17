// Pruebas del MINI-CORE (Modelo de comisiones). Se corren con: npm test
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calcularComisiones, buscarRegla, redondear } = require('../src/models/comisionModel');
const { validarRango, esFechaValida } = require('../src/utils/validaciones');

const reglas = [
  { nombre: 'Básica', monto_minimo: 500, porcentaje: 5 },
  { nombre: 'Plata', monto_minimo: 1000, porcentaje: 8 },
  { nombre: 'Oro', monto_minimo: 2000, porcentaje: 10 }
];

test('buscarRegla: elige la regla con el monto mínimo más alto que se alcanza', () => {
  assert.equal(buscarRegla(1500, reglas).nombre, 'Plata');
  assert.equal(buscarRegla(2000, reglas).nombre, 'Oro'); // el límite exacto cuenta
  assert.equal(buscarRegla(499.99, reglas), null);       // no alcanza ninguna
});

test('buscarRegla: funciona aunque las reglas vengan desordenadas', () => {
  const desordenadas = [reglas[2], reglas[0], reglas[1]];
  assert.equal(buscarRegla(1200, desordenadas).nombre, 'Plata');
});

test('calcularComisiones: suma por vendedor y aplica el porcentaje', () => {
  const vendedores = [{ id: 1, nombre: 'Ana' }, { id: 2, nombre: 'Beto' }];
  const ventas = [
    { vendedor_id: 1, monto: 800 },
    { vendedor_id: 1, monto: 400 },  // Ana: 1200 -> Plata 8% = 96
    { vendedor_id: 2, monto: 300 }   // Beto: 300 -> sin regla = 0
  ];
  const r = calcularComisiones(vendedores, ventas, reglas);

  assert.equal(r.filas[0].vendedor, 'Ana');
  assert.equal(r.filas[0].totalVendido, 1200);
  assert.equal(r.filas[0].comision, 96);
  assert.equal(r.filas[1].regla, 'Sin regla');
  assert.equal(r.filas[1].comision, 0);
  assert.equal(r.totalVentas, 1500);
  assert.equal(r.totalComisiones, 96);
});

test('calcularComisiones: un vendedor sin ventas en el rango sale con 0', () => {
  const r = calcularComisiones([{ id: 9, nombre: 'Sin ventas' }], [], reglas);
  assert.deepEqual(
    { n: r.filas[0].numeroVentas, total: r.filas[0].totalVendido, c: r.filas[0].comision },
    { n: 0, total: 0, c: 0 }
  );
});

test('calcularComisiones: sin reglas, todas las comisiones son 0', () => {
  const r = calcularComisiones([{ id: 1, nombre: 'Ana' }], [{ vendedor_id: 1, monto: 9999 }], []);
  assert.equal(r.totalComisiones, 0);
});

test('redondear: deja 2 decimales sin errores de coma flotante', () => {
  assert.equal(redondear(0.1 + 0.2), 0.3);
  assert.equal(redondear(1.005), 1.01);
});

test('validarRango: acepta un rango correcto y rechaza los incorrectos', () => {
  assert.equal(validarRango('2026-11-01', '2026-11-30'), null);
  assert.equal(validarRango('2026-11-01', '2026-11-01'), null); // mismo día
  assert.match(validarRango('', '2026-11-30'), /Debes elegir/);
  assert.match(validarRango('2026-12-01', '2026-11-30'), /no puede ser mayor/);
  assert.match(validarRango('2026-02-30', '2026-03-01'), /formato válido/);
});

test('esFechaValida: solo fechas reales AAAA-MM-DD', () => {
  assert.equal(esFechaValida('2024-02-29'), true);  // año bisiesto
  assert.equal(esFechaValida('2026-02-29'), false);
  assert.equal(esFechaValida('17/12/2026'), false);
});
