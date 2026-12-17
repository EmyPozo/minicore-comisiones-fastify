// Datos de ejemplo para probar el mini-core.
// Se cargan solo si la base está vacía (al primer arranque o con "npm run seed").

const vendedores = [
  { id: 1, nombre: 'Ana Torres' },
  { id: 2, nombre: 'Carlos Mena' },
  { id: 3, nombre: 'Lucía Andrade' },
  { id: 4, nombre: 'Diego Salazar' }
];

// Reglas por tramos: se aplica el porcentaje de la regla con el monto mínimo
// más alto que el total vendido alcanza. Si no alcanza ninguna, la comisión es 0.
const reglas = [
  { nombre: 'Básica',   monto_minimo: 500,  porcentaje: 5 },
  { nombre: 'Plata',    monto_minimo: 1000, porcentaje: 8 },
  { nombre: 'Oro',      monto_minimo: 2000, porcentaje: 10 },
  { nombre: 'Diamante', monto_minimo: 5000, porcentaje: 15 }
];

const ventas = [
  // Ana Torres
  { vendedor_id: 1, fecha: '2026-11-03', monto: 450 },
  { vendedor_id: 1, fecha: '2026-11-15', monto: 800 },
  { vendedor_id: 1, fecha: '2026-11-28', monto: 950 },
  { vendedor_id: 1, fecha: '2026-12-05', monto: 1200 },
  // Carlos Mena
  { vendedor_id: 2, fecha: '2026-11-07', monto: 300 },
  { vendedor_id: 2, fecha: '2026-11-20', monto: 350 },
  { vendedor_id: 2, fecha: '2026-12-10', monto: 2500 },
  // Lucía Andrade
  { vendedor_id: 3, fecha: '2026-11-02', monto: 1500 },
  { vendedor_id: 3, fecha: '2026-11-18', monto: 2000 },
  { vendedor_id: 3, fecha: '2026-11-25', monto: 1800 },
  { vendedor_id: 3, fecha: '2026-12-12', monto: 600 },
  // Diego Salazar
  { vendedor_id: 4, fecha: '2026-11-11', monto: 200 },
  { vendedor_id: 4, fecha: '2026-12-01', monto: 400 }
];

/**
 * Inserta los datos de ejemplo si la tabla de vendedores está vacía.
 * @returns {boolean} true si insertó datos.
 */
function cargarDatosSemilla(db, { forzar = false } = {}) {
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM vendedores').get();
  if (total > 0 && !forzar) return false;

  const insertar = db.transaction(() => {
    db.exec('DELETE FROM ventas; DELETE FROM reglas; DELETE FROM vendedores;');
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('ventas','reglas','vendedores');");

    const insVendedor = db.prepare('INSERT INTO vendedores (id, nombre) VALUES (@id, @nombre)');
    const insRegla = db.prepare('INSERT INTO reglas (nombre, monto_minimo, porcentaje) VALUES (@nombre, @monto_minimo, @porcentaje)');
    const insVenta = db.prepare('INSERT INTO ventas (vendedor_id, fecha, monto) VALUES (@vendedor_id, @fecha, @monto)');

    vendedores.forEach((v) => insVendedor.run(v));
    reglas.forEach((r) => insRegla.run(r));
    ventas.forEach((v) => insVenta.run(v));
  });
  insertar();
  return true;
}

module.exports = { cargarDatosSemilla, vendedores, reglas, ventas };
