// CONTROLADOR de ventas: listar, crear y eliminar.
const { esFechaValida, aNumero } = require('../utils/validaciones');

function crearVentaController({ ventaModel, vendedorModel }) {
  return {
    async listar(request, reply) {
      return reply.view('ventas/index.ejs', {
        titulo: 'Ventas',
        paginaActiva: 'ventas',
        ventas: ventaModel.listar(),
        vendedores: vendedorModel.listar(),
        hoy: new Date().toISOString().slice(0, 10),
        ok: request.query.ok,
        error: request.query.error
      });
    },

    async crear(request, reply) {
      const vendedorId = Number(request.body?.vendedorId);
      const fecha = String(request.body?.fecha ?? '');
      const monto = aNumero(request.body?.monto);

      let error = null;
      if (!vendedorModel.buscarPorId(vendedorId)) error = 'Elige un vendedor válido.';
      else if (!esFechaValida(fecha)) error = 'La fecha no es válida.';
      else if (!(monto > 0)) error = 'El monto debe ser un número mayor que 0.';

      if (error) return reply.redirect('/ventas?error=' + encodeURIComponent(error));

      ventaModel.crear({ vendedorId, fecha, monto });
      return reply.redirect('/ventas?ok=' + encodeURIComponent('Venta registrada.'));
    },

    async eliminar(request, reply) {
      const borrados = ventaModel.eliminar(Number(request.params.id));
      const msg = borrados ? 'ok=' + encodeURIComponent('Venta eliminada.') : 'error=' + encodeURIComponent('La venta no existe.');
      return reply.redirect('/ventas?' + msg);
    }
  };
}

module.exports = { crearVentaController };
