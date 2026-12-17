// Conexión a la base de datos SQLite y creación de las 3 tablas.
// La base vive en un solo archivo: data/comisiones.db (no hace falta instalar un servidor).
const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const RUTA_POR_DEFECTO = path.join(__dirname, '..', '..', 'data', 'comisiones.db');

const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS vendedores (
    id     INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ventas (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    vendedor_id INTEGER NOT NULL,
    fecha       TEXT    NOT NULL,           -- formato AAAA-MM-DD
    monto       REAL    NOT NULL CHECK (monto > 0),
    FOREIGN KEY (vendedor_id) REFERENCES vendedores(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS reglas (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre       TEXT NOT NULL,
    monto_minimo REAL NOT NULL CHECK (monto_minimo >= 0),
    porcentaje   REAL NOT NULL CHECK (porcentaje >= 0 AND porcentaje <= 100)
  );

  CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(fecha);
`;

/**
 * Abre (o crea) la base de datos y se asegura de que existan las tablas.
 * @param {string} rutaArchivo  Ruta del archivo .db, o ':memory:' para pruebas.
 */
function abrirBaseDeDatos(rutaArchivo = process.env.DB_PATH || RUTA_POR_DEFECTO) {
  if (rutaArchivo !== ':memory:') {
    fs.mkdirSync(path.dirname(rutaArchivo), { recursive: true });
  }
  const db = new Database(rutaArchivo);
  db.pragma('foreign_keys = ON');
  db.exec(ESQUEMA);
  return db;
}

module.exports = { abrirBaseDeDatos, RUTA_POR_DEFECTO };
