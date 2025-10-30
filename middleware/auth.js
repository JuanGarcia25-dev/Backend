const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// Middleware para verificar el token JWT
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de acceso requerido'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const usuario = await Usuario.findById(decoded.id).select('-contraseña');
    
    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    if (usuario.estado !== 'activo') {
      return res.status(401).json({
        success: false,
        message: 'Usuario inactivo'
      });
    }

    req.user = usuario;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expirado'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Error en la autenticación',
      error: error.message
    });
  }
};

// Middleware para verificar roles de usuario
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
    }

    if (!roles.includes(req.user.tipo_usuario)) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para acceder a este recurso'
      });
    }

    next();
  };
};

// Middleware para verificar si el usuario es conductor
const isConductor = async (req, res, next) => {
  try {
    if (req.user.tipo_usuario !== 'conductor') {
      return res.status(403).json({
        success: false,
        message: 'Solo los conductores pueden acceder a este recurso'
      });
    }

    // Verificar si el conductor está activo
    const Conductor = require('../models/Conductor');
    const conductor = await Conductor.findOne({ id_usuario: req.user._id });
    
    if (!conductor) {
      return res.status(403).json({
        success: false,
        message: 'Perfil de conductor no encontrado'
      });
    }

    if (conductor.status !== 'activo') {
      return res.status(403).json({
        success: false,
        message: 'Conductor inactivo'
      });
    }

    req.conductor = conductor;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error verificando conductor',
      error: error.message
    });
  }
};

// Middleware para verificar si el usuario es administrador
const isAdmin = (req, res, next) => {
  if (req.user.tipo_usuario !== 'administrador') {
    return res.status(403).json({
      success: false,
      message: 'Solo los administradores pueden acceder a este recurso'
    });
  }
  next();
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  isConductor,
  isAdmin
};
