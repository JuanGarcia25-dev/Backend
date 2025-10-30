const Conductor = require('../models/Conductor');
const Usuario = require('../models/Usuario');

// Obtener todos los conductores
const getConductores = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    let query = {};
    if (status) query.status = status;

    const conductores = await Conductor.find(query)
      .populate('id_usuario', 'nombre correo telefono')
      .sort({ creado_en: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Conductor.countDocuments(query);

    res.json({
      success: true,
      data: {
        conductores,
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
      message: 'Error al obtener conductores',
      error: error.message
    });
  }
};

// Obtener conductor por ID
const getConductorById = async (req, res) => {
  try {
    const conductor = await Conductor.findById(req.params.id)
      .populate('id_usuario', 'nombre correo telefono');

    if (!conductor) {
      return res.status(404).json({
        success: false,
        message: 'Conductor no encontrado'
      });
    }

    res.json({
      success: true,
      data: { conductor }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener conductor',
      error: error.message
    });
  }
};

// Crear conductor
const createConductor = async (req, res) => {
  try {
    const { id_usuario, ine, licencia_conducir, tarjeta_circulacion } = req.body;

    // Verificar si el usuario existe
    const usuario = await Usuario.findById(id_usuario);
    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Verificar si el usuario ya es conductor
    const conductorExistente = await Conductor.findOne({ id_usuario });
    if (conductorExistente) {
      return res.status(400).json({
        success: false,
        message: 'El usuario ya es conductor'
      });
    }

    // Crear conductor
    const conductor = new Conductor({
      id_usuario,
      ine,
      licencia_conducir,
      tarjeta_circulacion
    });

    await conductor.save();

    // Actualizar tipo de usuario
    await Usuario.findByIdAndUpdate(id_usuario, { tipo_usuario: 'conductor' });

    const conductorConUsuario = await Conductor.findById(conductor._id)
      .populate('id_usuario', 'nombre correo telefono');

    res.status(201).json({
      success: true,
      message: 'Conductor creado exitosamente',
      data: { conductor: conductorConUsuario }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al crear conductor',
      error: error.message
    });
  }
};

// Actualizar conductor
const updateConductor = async (req, res) => {
  try {
    const { ine, licencia_conducir, tarjeta_circulacion, status } = req.body;
    const updateData = {};

    if (ine) updateData.ine = ine;
    if (licencia_conducir) updateData.licencia_conducir = licencia_conducir;
    if (tarjeta_circulacion) updateData.tarjeta_circulacion = tarjeta_circulacion;
    if (status) updateData.status = status;

    const conductor = await Conductor.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('id_usuario', 'nombre correo telefono');

    if (!conductor) {
      return res.status(404).json({
        success: false,
        message: 'Conductor no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Conductor actualizado exitosamente',
      data: { conductor }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar conductor',
      error: error.message
    });
  }
};

// Eliminar conductor
const deleteConductor = async (req, res) => {
  try {
    const conductor = await Conductor.findByIdAndUpdate(
      req.params.id,
      { status: 'inactivo' },
      { new: true }
    );

    if (!conductor) {
      return res.status(404).json({
        success: false,
        message: 'Conductor no encontrado'
      });
    }

    // Revertir tipo de usuario a pasajero
    await Usuario.findByIdAndUpdate(conductor.id_usuario, { tipo_usuario: 'pasajero' });

    res.json({
      success: true,
      message: 'Conductor eliminado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar conductor',
      error: error.message
    });
  }
};

// Obtener conductor por usuario
const getConductorByUsuario = async (req, res) => {
  try {
    const conductor = await Conductor.findOne({ id_usuario: req.params.id })
      .populate('id_usuario', 'nombre correo telefono');

    if (!conductor) {
      return res.status(404).json({
        success: false,
        message: 'Conductor no encontrado'
      });
    }

    res.json({
      success: true,
      data: { conductor }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener conductor',
      error: error.message
    });
  }
};

// Actualizar calificación del conductor
const updateCalificacion = async (req, res) => {
  try {
    const { calificacion } = req.body;

    if (calificacion < 1 || calificacion > 5) {
      return res.status(400).json({
        success: false,
        message: 'La calificación debe estar entre 1 y 5'
      });
    }

    const conductor = await Conductor.findById(req.params.id);
    if (!conductor) {
      return res.status(404).json({
        success: false,
        message: 'Conductor no encontrado'
      });
    }

    await conductor.actualizarCalificacion(calificacion);

    res.json({
      success: true,
      message: 'Calificación actualizada exitosamente',
      data: { 
        conductor: {
          calificacion: conductor.calificacion,
          total_calificaciones: conductor.total_calificaciones
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar calificación',
      error: error.message
    });
  }
};

// Obtener estadísticas de conductores
const getConductorStats = async (req, res) => {
  try {
    const totalConductores = await Conductor.countDocuments();
    const conductoresActivos = await Conductor.countDocuments({ status: 'activo' });
    const conductoresPendientes = await Conductor.countDocuments({ status: 'pendiente_verificacion' });
    const conductoresSuspendidos = await Conductor.countDocuments({ status: 'suspendido' });

    // Conductor con mejor calificación
    const mejorConductor = await Conductor.findOne({ status: 'activo' })
      .sort({ calificacion: -1 })
      .populate('id_usuario', 'nombre');

    // Conductor con más viajes
    const conductorMasViajes = await Conductor.findOne({ status: 'activo' })
      .sort({ total_viajes: -1 })
      .populate('id_usuario', 'nombre');

    res.json({
      success: true,
      data: {
        total: totalConductores,
        activos: conductoresActivos,
        pendientes: conductoresPendientes,
        suspendidos: conductoresSuspendidos,
        mejor_calificacion: mejorConductor,
        mas_viajes: conductorMasViajes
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
  getConductores,
  getConductorById,
  createConductor,
  updateConductor,
  deleteConductor,
  getConductorByUsuario,
  updateCalificacion,
  getConductorStats
};
