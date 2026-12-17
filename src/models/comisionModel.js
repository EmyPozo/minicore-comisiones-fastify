// MODELO Comisión: aquí está el MINI-CORE (la lógica de negocio principal).
//
// Pasos:
//   1. Filtrar las ventas que están dentro del rango de fechas.
//   2. Sumar el total vendido por cada vendedor.
//   3. Buscar la regla que le toca: la de monto mínimo más alto que el total alcanza.
//   4. Comisión = total vendido x porcentaje de la regla / 100.

/** Redondea a 2 decimales (dinero). */
function redondear(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/**
 * Devuelve la regla que corresponde a un total vendido, o null si no alcanza ninguna.
 * @param {number} total
 * @param {Array<{monto_minimo:number, porcentaje:number}>} reglas
 */
function buscarRegla(total, reglas) {
  let elegida = null;
  for (const regla of reglas) {
    if (total >= regla.monto_minimo && (!elegida || regla.monto_minimo > elegida.monto_minimo)) {
      elegida = regla;
    }
  }
  return elegida;
}

/**
 * Calcula la comisión de cada vendedor. Función pura (no toca la base de datos),
 * así se puede probar fácil.
 * @param {Array<{id:number, nombre:string}>} vendedores
 * @param {Array<{vendedor_id:number, monto:number}>} ventasEnRango  ventas ya filtradas por fecha
 * @param {Array} reglas
 */
function calcularComisiones(vendedores, ventasEnRango, reglas) {
  const filas = vendedores.map((vendedor) => {
    const susVentas = ventasEnRango.filter((v) => v.vendedor_id === vendedor.id);
    const totalVendido = redondear(susVentas.reduce((suma, v) => suma + v.monto, 0));
    const regla = buscarRegla(totalVendido, reglas);
    const porcentaje = regla ? regla.porcentaje : 0;

    return {
      vendedorId: vendedor.id,
      vendedor: vendedor.nombre,
      numeroVentas: susVentas.length,
      totalVendido,
      regla: regla ? regla.nombre : 'Sin regla',
      porcentaje,
      comision: redondear((totalVendido * porcentaje) / 100)
    };
  });

  // Primero los que más comisión ganan.
  filas.sort((a, b) => b.comision - a.comision || b.totalVendido - a.totalVendido);

  return {
    filas,
    totalVentas: redondear(filas.reduce((s, f) => s + f.totalVendido, 0)),
    totalComisiones: redondear(filas.reduce((s, f) => s + f.comision, 0))
  };
}

/** Modelo que junta los datos de la base y llama al cálculo. */
function crearComisionModel({ vendedorModel, ventaModel, reglaModel }) {
  return {
    calcularPorRango(fechaInicio, fechaFin) {
      const vendedores = vendedorModel.listar();
      const ventas = ventaModel.listarPorRango(fechaInicio, fechaFin);
      const reglas = reglaModel.listar();
      return { ...calcularComisiones(vendedores, ventas, reglas), ventas, reglas };
    }
  };
}

module.exports = { crearComisionModel, calcularComisiones, buscarRegla, redondear };
