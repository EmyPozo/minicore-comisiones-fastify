// MODELO Venta: todo lo que tiene que ver con la tabla "ventas".
function crearVentaModel(db) {
  return {
    listar() {
      return db.prepare(`
        SELECT ve.id, ve.fecha, ve.monto, ve.vendedor_id, v.nombre AS vendedor
        FROM ventas ve
        JOIN vendedores v ON v.id = ve.vendedor_id
        ORDER BY ve.fecha DESC, ve.id DESC
      `).all();
    },

    /** Ventas cuya fecha está dentro del rango (incluye ambos extremos). */
    listarPorRango(fechaInicio, fechaFin) {
      return db.prepare(`
        SELECT ve.id, ve.fecha, ve.monto, ve.vendedor_id, v.nombre AS vendedor
        FROM ventas ve
        JOIN vendedores v ON v.id = ve.vendedor_id
        WHERE ve.fecha BETWEEN ? AND ?
        ORDER BY ve.fecha, ve.id
      `).all(fechaInicio, fechaFin);
    },

    crear({ vendedorId, fecha, monto }) {
      const info = db
        .prepare('INSERT INTO ventas (vendedor_id, fecha, monto) VALUES (?, ?, ?)')
        .run(vendedorId, fecha, monto);
      return info.lastInsertRowid;
    },

    eliminar(id) {
      return db.prepare('DELETE FROM ventas WHERE id = ?').run(id).changes;
    }
  };
}

module.exports = { crearVentaModel };
