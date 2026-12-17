// Comando: npm run seed
// Borra los datos actuales y vuelve a cargar los datos de ejemplo.
const { abrirBaseDeDatos } = require('../config/database');
const { cargarDatosSemilla } = require('./datosSemilla');

const db = abrirBaseDeDatos();
cargarDatosSemilla(db, { forzar: true });
db.close();
console.log('Datos de ejemplo cargados en data/comisiones.db');
