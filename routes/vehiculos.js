const express = require('express');
const router = express.Router();
const {
  getVehiculos,
  getVehiculoById,
  createVehiculo,
  updateVehiculo,
  deleteVehiculo,
  getVehiculosByConductor,
  getVehiculosDisponibles,
  getVehiculoStats
} = require('../controllers/vehiculoController');
const { authenticateToken, authorizeRoles, isAdmin } = require('../middleware/auth');
const { validateVehiculo, validateObjectId, validateQuery } = require('../middleware/validation');

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas públicas
router.get('/', validateQuery, getVehiculos);
router.get('/disponibles', getVehiculosDisponibles);
router.get('/stats', getVehiculoStats);
router.get('/conductor/:id', validateObjectId, getVehiculosByConductor);
router.get('/:id', validateObjectId, getVehiculoById);

// Rutas para administradores
router.post('/', isAdmin, validateVehiculo, createVehiculo);
router.put('/:id', isAdmin, validateObjectId, updateVehiculo);
router.delete('/:id', isAdmin, validateObjectId, deleteVehiculo);

module.exports = router;
