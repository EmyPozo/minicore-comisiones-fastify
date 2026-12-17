// MODELO Vendedor: todo lo que tiene que ver con la tabla "vendedores".
function crearVendedorModel(db) {
  return {
    listar() {
      return db.prepare(`
        SELECT v.id, v.nombre, COUNT(ve.id) AS numero_ventas
        FROM vendedores v
        LEFT JOIN ventas ve ON ve.vendedor_id = v.id
        GROUP BY v.id
        ORDER BY v.nombre
      `).all();
    },

    buscarPorId(id) {
      return db.prepare('SELECT id, nombre FROM vendedores WHERE id = ?').get(id);
    },

    crear(nombre) {
      const info = db.prepare('INSERT INTO vendedores (nombre) VALUES (?)').run(nombre);
      return info.lastInsertRowid;
    },

    eliminar(id) {
      // Las ventas del vendedor se borran solas (ON DELETE CASCADE).
      return db.prepare('DELETE FROM vendedores WHERE id = ?').run(id).changes;
    }
  };
}

module.exports = { crearVendedorModel };
