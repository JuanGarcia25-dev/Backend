const express = require('express');
const router = express.Router();
const {
  getLugaresTuristicos,
  getLugarTuristicoById,
  createLugarTuristico,
  updateLugarTuristico,
  deleteLugarTuristico,
  searchLugaresTuristicos,
  getLugaresPopulares,
  getLugarTuristicoStats
} = require('../controllers/lugarTuristicoController');
const { authenticateToken, authorizeRoles, isAdmin } = require('../middleware/auth');
const { validateLugarTuristico, validateObjectId, validateQuery } = require('../middleware/validation');

// Rutas públicas (no requieren autenticación)
router.get('/', validateQuery, getLugaresTuristicos);
router.get('/search', searchLugaresTuristicos);
router.get('/populares', getLugaresPopulares);
router.get('/stats', getLugarTuristicoStats);
router.get('/:id', validateObjectId, getLugarTuristicoById);

// Rutas protegidas para administradores
router.post('/', authenticateToken, isAdmin, validateLugarTuristico, createLugarTuristico);
router.put('/:id', authenticateToken, isAdmin, validateObjectId, updateLugarTuristico);
router.delete('/:id', authenticateToken, isAdmin, validateObjectId, deleteLugarTuristico);

module.exports = router;
