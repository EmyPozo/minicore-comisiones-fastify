// MODELO Regla: todo lo que tiene que ver con la tabla "reglas".
function crearReglaModel(db) {
  return {
    /** Reglas ordenadas de menor a mayor monto mínimo. */
    listar() {
      return db
        .prepare('SELECT id, nombre, monto_minimo, porcentaje FROM reglas ORDER BY monto_minimo')
        .all();
    },

    crear({ nombre, montoMinimo, porcentaje }) {
      const info = db
        .prepare('INSERT INTO reglas (nombre, monto_minimo, porcentaje) VALUES (?, ?, ?)')
        .run(nombre, montoMinimo, porcentaje);
      return info.lastInsertRowid;
    },

    eliminar(id) {
      return db.prepare('DELETE FROM reglas WHERE id = ?').run(id).changes;
    }
  };
}

module.exports = { crearReglaModel };
