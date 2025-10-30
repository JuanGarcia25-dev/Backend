const Usuario = require('../models/Usuario');

// Obtener todos los usuarios (solo administradores)
const getUsuarios = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const estado = req.query.estado;
    const tipo_usuario = req.query.tipo_usuario;

    let query = {};
    if (estado) query.estado = estado;
    if (tipo_usuario) query.tipo_usuario = tipo_usuario;

    const usuarios = await Usuario.find(query)
      .select('-contraseña')
      .sort({ creado_en: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Usuario.countDocuments(query);

    res.json({
      success: true,
      data: {
        usuarios,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuarios',
      error: error.message
    });
  }
};

// Obtener usuario por ID
const getUsuarioById = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id).select('-contraseña');
    
    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: { usuario }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuario',
      error: error.message
    });
  }
};

// Actualizar usuario
const updateUsuario = async (req, res) => {
  try {
    const { nombre, telefono, estado } = req.body;
    const updateData = {};

    if (nombre) updateData.nombre = nombre;
    if (telefono) updateData.telefono = telefono;
    if (estado) updateData.estado = estado;

    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-contraseña');

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      data: { usuario }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar usuario',
      error: error.message
    });
  }
};

// Eliminar usuario (soft delete)
const deleteUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id,
      { estado: 'inactivo' },
      { new: true }
    );

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar usuario',
      error: error.message
    });
  }
};

// Obtener estadísticas de usuarios
const getUsuarioStats = async (req, res) => {
  try {
    const totalUsuarios = await Usuario.countDocuments();
    const usuariosActivos = await Usuario.countDocuments({ estado: 'activo' });
    const usuariosInactivos = await Usuario.countDocuments({ estado: 'inactivo' });
    const pasajeros = await Usuario.countDocuments({ tipo_usuario: 'pasajero' });
    const conductores = await Usuario.countDocuments({ tipo_usuario: 'conductor' });
    const administradores = await Usuario.countDocuments({ tipo_usuario: 'administrador' });

    // Usuarios registrados en los últimos 30 días
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - 30);
    const usuariosRecientes = await Usuario.countDocuments({
      creado_en: { $gte: fechaLimite }
    });

    res.json({
      success: true,
      data: {
        total: totalUsuarios,
        activos: usuariosActivos,
        inactivos: usuariosInactivos,
        por_tipo: {
          pasajeros,
          conductores,
          administradores
        },
        recientes_30_dias: usuariosRecientes
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
};

module.exports = {
  getUsuarios,
  getUsuarioById,
  updateUsuario,
  deleteUsuario,
  getUsuarioStats
};
