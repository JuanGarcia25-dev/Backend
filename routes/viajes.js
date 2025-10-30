const express = require('express');
const router = express.Router();
const {
  getViajes,
  getViajeById,
  createViaje,
  updateViaje,
  deleteViaje,
  getViajesByPasajero,
  getViajesByConductor,
  getViajesDisponibles,
  aceptarViaje,
  getViajeStats
} = require('../controllers/viajeController');
const { authenticateToken, authorizeRoles, isConductor } = require('../middleware/auth');
const { validateViaje, validateObjectId, validateQuery } = require('../middleware/validation');

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas públicas
router.get('/', validateQuery, getViajes);
router.get('/disponibles', getViajesDisponibles);
router.get('/stats', getViajeStats);
router.get('/pasajero/:id', validateObjectId, getViajesByPasajero);
router.get('/conductor/:id', validateObjectId, getViajesByConductor);
router.get('/:id', validateObjectId, getViajeById);

// Rutas para crear/actualizar viajes
router.post('/', validateViaje, createViaje);
router.put('/:id', validateObjectId, updateViaje);
router.delete('/:id', validateObjectId, deleteViaje);

// Ruta para conductores aceptar viajes
router.post('/:id/aceptar', isConductor, validateObjectId, aceptarViaje);

module.exports = router;
