// CONTROLADOR de la página de inicio: muestra un resumen de las 3 tablas.
function crearInicioController({ vendedorModel, ventaModel, reglaModel }) {
  return {
    async inicio(request, reply) {
      const ventas = ventaModel.listar();
      return reply.view('inicio.ejs', {
        titulo: 'Inicio',
        paginaActiva: 'inicio',
        totalVendedores: vendedorModel.listar().length,
        totalVentas: ventas.length,
        montoVentas: ventas.reduce((s, v) => s + v.monto, 0),
        totalReglas: reglaModel.listar().length
      });
    }
  };
}

module.exports = { crearInicioController };
