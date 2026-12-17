// Funciones pequeñas para revisar lo que llega de los formularios.

/** true si el texto es una fecha real con formato AAAA-MM-DD. */
function esFechaValida(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === texto;
}

/**
 * Revisa el rango de fechas del filtro.
 * @returns {string|null} mensaje de error, o null si está bien.
 */
function validarRango(fechaInicio, fechaFin) {
  if (!fechaInicio || !fechaFin) return 'Debes elegir la fecha de inicio y la fecha de fin.';
  if (!esFechaValida(fechaInicio) || !esFechaValida(fechaFin)) return 'Las fechas no tienen un formato válido (AAAA-MM-DD).';
  if (fechaInicio > fechaFin) return 'La fecha de inicio no puede ser mayor que la fecha de fin.';
  return null;
}

/** Convierte a número; devuelve NaN si no es un número válido. */
function aNumero(valor) {
  if (valor === undefined || valor === null || String(valor).trim() === '') return NaN;
  return Number(String(valor).replace(',', '.'));
}

module.exports = { esFechaValida, validarRango, aNumero };
