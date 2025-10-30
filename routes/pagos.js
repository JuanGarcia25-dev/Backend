const express = require('express');
const router = express.Router();
const {
  getPagos,
  getPagoById,
  createPago,
  updatePagoEstado,
  getPagosByUsuario,
  getPagosByConductor,
  getPagosByViaje,
  procesarPagoTarjeta,
  getPagoStats
} = require('../controllers/pagoController');
const { authenticateToken, authorizeRoles, isAdmin } = require('../middleware/auth');
const { validatePago, validateObjectId, validateQuery } = require('../middleware/validation');

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas públicas
router.get('/', validateQuery, getPagos);
router.get('/stats', getPagoStats);
router.get('/usuario/:id', validateObjectId, getPagosByUsuario);
router.get('/conductor/:id', validateObjectId, getPagosByConductor);
router.get('/viaje/:id', validateObjectId, getPagosByViaje);
router.get('/:id', validateObjectId, getPagoById);

// Rutas para crear/actualizar pagos
router.post('/', validatePago, createPago);
router.put('/:id/estado', validateObjectId, updatePagoEstado);
router.post('/:id/procesar-tarjeta', validateObjectId, procesarPagoTarjeta);

module.exports = router;
