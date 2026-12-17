// CONTROLADOR de reglas de comisión: listar, crear y eliminar.
const { aNumero } = require('../utils/validaciones');

function crearReglaController({ reglaModel }) {
  return {
    async listar(request, reply) {
      return reply.view('reglas/index.ejs', {
        titulo: 'Reglas de comisión',
        paginaActiva: 'reglas',
        reglas: reglaModel.listar(),
        ok: request.query.ok,
        error: request.query.error
      });
    },

    async crear(request, reply) {
      const nombre = String(request.body?.nombre ?? '').trim();
      const montoMinimo = aNumero(request.body?.montoMinimo);
      const porcentaje = aNumero(request.body?.porcentaje);

      let error = null;
      if (nombre.length < 2) error = 'Escribe un nombre para la regla.';
      else if (!(montoMinimo >= 0)) error = 'El monto mínimo debe ser 0 o más.';
      else if (!(porcentaje >= 0 && porcentaje <= 100)) error = 'El porcentaje debe estar entre 0 y 100.';
      else if (reglaModel.listar().some((r) => r.monto_minimo === montoMinimo)) error = 'Ya existe una regla con ese monto mínimo.';

      if (error) return reply.redirect('/reglas?error=' + encodeURIComponent(error));

      reglaModel.crear({ nombre, montoMinimo, porcentaje });
      return reply.redirect('/reglas?ok=' + encodeURIComponent(`Regla "${nombre}" agregada.`));
    },

    async eliminar(request, reply) {
      const borrados = reglaModel.eliminar(Number(request.params.id));
      const msg = borrados ? 'ok=' + encodeURIComponent('Regla eliminada.') : 'error=' + encodeURIComponent('La regla no existe.');
      return reply.redirect('/reglas?' + msg);
    }
  };
}

module.exports = { crearReglaController };
