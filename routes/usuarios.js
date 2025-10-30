const express = require('express');
const router = express.Router();
const {
  getUsuarios,
  getUsuarioById,
  updateUsuario,
  deleteUsuario,
  getUsuarioStats
} = require('../controllers/usuarioController');
const { authenticateToken, authorizeRoles, isAdmin } = require('../middleware/auth');
const { validateObjectId, validateQuery } = require('../middleware/validation');

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas para administradores
router.get('/', isAdmin, validateQuery, getUsuarios);
router.get('/stats', isAdmin, getUsuarioStats);
router.get('/:id', isAdmin, validateObjectId, getUsuarioById);
router.put('/:id', isAdmin, validateObjectId, updateUsuario);
router.delete('/:id', isAdmin, validateObjectId, deleteUsuario);

module.exports = router;
