const express = require('express');
const router = express.Router();
const {
  getConductores,
  getConductorById,
  createConductor,
  updateConductor,
  deleteConductor,
  getConductorByUsuario,
  updateCalificacion,
  getConductorStats
} = require('../controllers/conductorController');
const { authenticateToken, authorizeRoles, isAdmin } = require('../middleware/auth');
const { validateConductor, validateObjectId, validateQuery } = require('../middleware/validation');

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas públicas para conductores
router.get('/', validateQuery, getConductores);
router.get('/stats', getConductorStats);
router.get('/usuario/:id', validateObjectId, getConductorByUsuario);
router.get('/:id', validateObjectId, getConductorById);

// Rutas para crear/actualizar conductor (solo administradores o el mismo usuario)
router.post('/', isAdmin, validateConductor, createConductor);
router.put('/:id', isAdmin, validateObjectId, updateConductor);
router.delete('/:id', isAdmin, validateObjectId, deleteConductor);

// Ruta para actualizar calificación
router.put('/:id/calificacion', validateObjectId, updateCalificacion);

module.exports = router;
