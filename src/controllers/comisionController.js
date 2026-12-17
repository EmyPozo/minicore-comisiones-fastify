// CONTROLADOR de comisiones: recibe el rango de fechas, le pide el cálculo
// al Modelo y manda el resultado a la Vista (o como JSON en la API).
const { validarRango } = require('../utils/validaciones');

function crearComisionController({ comisionModel, ventaModel }) {
  /** Atajos para el filtro: "Todo el periodo" y cada mes que tiene ventas. */
  function obtenerAtajos() {
    const ventas = ventaModel.listar();
    if (ventas.length === 0) return [];
    const fechas = ventas.map((v) => v.fecha).sort();
    const atajos = [{ texto: 'Todo el periodo', inicio: fechas[0], fin: fechas[fechas.length - 1] }];

    const meses = [...new Set(fechas.map((f) => f.slice(0, 7)))];
    for (const mes of meses) {
      const [anio, numMes] = mes.split('-').map(Number);
      const ultimoDia = new Date(Date.UTC(anio, numMes, 0)).getUTCDate();
      const nombreMes = new Date(Date.UTC(anio, numMes - 1, 1))
        .toLocaleDateString('es-EC', { month: 'long', year: 'numeric', timeZone: 'UTC' });
      atajos.push({
        texto: nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1),
        inicio: `${mes}-01`,
        fin: `${mes}-${String(ultimoDia).padStart(2, '0')}`
      });
    }
    return atajos;
  }

  return {
    /** GET /comisiones?fechaInicio=AAAA-MM-DD&fechaFin=AAAA-MM-DD */
    async mostrar(request, reply) {
      const { fechaInicio = '', fechaFin = '' } = request.query;
      const seFiltro = fechaInicio !== '' || fechaFin !== '';
      let error = null;
      let resultado = null;

      if (seFiltro) {
        error = validarRango(fechaInicio, fechaFin);
        if (!error) resultado = comisionModel.calcularPorRango(fechaInicio, fechaFin);
      }

      if (error) reply.code(400);
      return reply.view('comisiones/index.ejs', {
        titulo: 'Calcular comisiones',
        paginaActiva: 'comisiones',
        fechaInicio,
        fechaFin,
        error,
        resultado,
        atajos: obtenerAtajos()
      });
    },

    /** GET /api/comisiones?fechaInicio=...&fechaFin=...  (mismo cálculo, en JSON) */
    async api(request, reply) {
      const { fechaInicio, fechaFin } = request.query;
      const error = validarRango(fechaInicio, fechaFin);
      if (error) return reply.code(400).send({ error });

      const { filas, totalVentas, totalComisiones } = comisionModel.calcularPorRango(fechaInicio, fechaFin);
      return { fechaInicio, fechaFin, totalVentas, totalComisiones, comisiones: filas };
    }
  };
}

module.exports = { crearComisionController };
