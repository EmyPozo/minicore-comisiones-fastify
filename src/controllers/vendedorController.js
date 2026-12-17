// CONTROLADOR de vendedores: listar, crear y eliminar.
function crearVendedorController({ vendedorModel }) {
  return {
    async listar(request, reply) {
      return reply.view('vendedores/index.ejs', {
        titulo: 'Vendedores',
        paginaActiva: 'vendedores',
        vendedores: vendedorModel.listar(),
        ok: request.query.ok,
        error: request.query.error
      });
    },

    async crear(request, reply) {
      const nombre = String(request.body?.nombre ?? '').trim();
      if (nombre.length < 3) {
        return reply.redirect('/vendedores?error=' + encodeURIComponent('El nombre debe tener al menos 3 letras.'));
      }
      vendedorModel.crear(nombre);
      return reply.redirect('/vendedores?ok=' + encodeURIComponent(`Vendedor "${nombre}" agregado.`));
    },

    async eliminar(request, reply) {
      const borrados = vendedorModel.eliminar(Number(request.params.id));
      const msg = borrados ? 'ok=' + encodeURIComponent('Vendedor eliminado (y sus ventas).') : 'error=' + encodeURIComponent('El vendedor no existe.');
      return reply.redirect('/vendedores?' + msg);
    }
  };
}

module.exports = { crearVendedorController };
