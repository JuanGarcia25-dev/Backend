const Viaje = require('../models/Viaje');
const PasajeroViaje = require('../models/PasajeroViaje');
const AceptacionViaje = require('../models/AceptacionViaje');
const OfertaViaje = require('../models/OfertaViaje');

// Obtener todos los viajes
const getViajes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const estado = req.query.estado;
    const tipo_viaje = req.query.tipo_viaje;
    const origen = req.query.origen;
    const destino = req.query.destino;

    let query = {};
    if (estado) query.estado = estado;
    if (tipo_viaje) query.tipo_viaje = tipo_viaje;
    if (origen) query.origen = new RegExp(origen, 'i');
    if (destino) query.destino = new RegExp(destino, 'i');

    const viajes = await Viaje.find(query)
      .populate('id_pasajero', 'nombre correo telefono')
      .populate('id_conductor', 'ine licencia_conducir')
      .populate({
        path: 'id_conductor',
        populate: {
          path: 'id_usuario',
          select: 'nombre correo telefono'
        }
      })
      .populate('id_vehiculo', 'marca modelo placa pasajeros')
      .populate('id_lugar', 'nombre descripcion ubicacion')
      .sort({ creado_en: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Viaje.countDocuments(query);

    res.json({
      success: true,
      data: {
        viajes,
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
      message: 'Error al obtener viajes',
      error: error.message
    });
  }
};

// Obtener viaje por ID
const getViajeById = async (req, res) => {
  try {
    const viaje = await Viaje.findById(req.params.id)
      .populate('id_pasajero', 'nombre correo telefono')
      .populate('id_conductor', 'ine licencia_conducir')
      .populate({
        path: 'id_conductor',
        populate: {
          path: 'id_usuario',
          select: 'nombre correo telefono'
        }
      })
      .populate('id_vehiculo', 'marca modelo placa pasajeros')
      .populate('id_lugar', 'nombre descripcion ubicacion');

    if (!viaje) {
      return res.status(404).json({
        success: false,
        message: 'Viaje no encontrado'
      });
    }

    res.json({
      success: true,
      data: { viaje }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener viaje',
      error: error.message
    });
  }
};

// Crear viaje
const createViaje = async (req, res) => {
  try {
    const {
      origen,
      destino,
      tipo_viaje,
      precio_sugerido,
      precio_ofrecido_pasajero,
      cupo_maximo,
      horario_salida,
      hora_llegada_estimada,
      id_lugar,
      coordenadas_origen,
      coordenadas_destino,
      distancia_km,
      duracion_estimada_minutos,
      notas_pasajero
    } = req.body;

    const viaje = new Viaje({
      id_pasajero: req.user._id,
      origen,
      destino,
      tipo_viaje,
      precio_sugerido,
      precio_ofrecido_pasajero,
      cupo_maximo,
      horario_salida,
      hora_llegada_estimada,
      id_lugar,
      coordenadas_origen,
      coordenadas_destino,
      distancia_km,
      duracion_estimada_minutos,
      notas_pasajero
    });

    await viaje.save();

    // Si es un viaje turístico, agregar al pasajero al viaje
    if (tipo_viaje === 'turístico') {
      const pasajeroViaje = new PasajeroViaje({
        id_viaje: viaje._id,
        id_pasajero: req.user._id,
        estado: 'confirmado',
        precio_pagado: precio_ofrecido_pasajero || precio_sugerido
      });
      await pasajeroViaje.save();

      // Actualizar contador de pasajeros
      viaje.pasajeros_actuales = 1;
      await viaje.save();
    }

    const viajeCompleto = await Viaje.findById(viaje._id)
      .populate('id_pasajero', 'nombre correo telefono')
      .populate('id_lugar', 'nombre descripcion ubicacion');

    res.status(201).json({
      success: true,
      message: 'Viaje creado exitosamente',
      data: { viaje: viajeCompleto }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al crear viaje',
      error: error.message
    });
  }
};

// Actualizar viaje
const updateViaje = async (req, res) => {
  try {
    const {
      origen,
      destino,
      precio_sugerido,
      precio_ofrecido_pasajero,
      horario_salida,
      hora_llegada_estimada,
      estado,
      notas_pasajero,
      notas_conductor
    } = req.body;

    const updateData = {};
    if (origen) updateData.origen = origen;
    if (destino) updateData.destino = destino;
    if (precio_sugerido !== undefined) updateData.precio_sugerido = precio_sugerido;
    if (precio_ofrecido_pasajero !== undefined) updateData.precio_ofrecido_pasajero = precio_ofrecido_pasajero;
    if (horario_salida) updateData.horario_salida = horario_salida;
    if (hora_llegada_estimada) updateData.hora_llegada_estimada = hora_llegada_estimada;
    if (estado) updateData.estado = estado;
    if (notas_pasajero) updateData.notas_pasajero = notas_pasajero;
    if (notas_conductor) updateData.notas_conductor = notas_conductor;

    const viaje = await Viaje.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('id_pasajero', 'nombre correo telefono')
     .populate('id_conductor', 'ine licencia_conducir')
     .populate({
       path: 'id_conductor',
       populate: {
         path: 'id_usuario',
         select: 'nombre correo telefono'
       }
     })
     .populate('id_vehiculo', 'marca modelo placa pasajeros')
     .populate('id_lugar', 'nombre descripcion ubicacion');

    if (!viaje) {
      return res.status(404).json({
        success: false,
        message: 'Viaje no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Viaje actualizado exitosamente',
      data: { viaje }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar viaje',
      error: error.message
    });
  }
};

// Eliminar viaje
const deleteViaje = async (req, res) => {
  try {
    const viaje = await Viaje.findByIdAndUpdate(
      req.params.id,
      { estado: 'cancelado' },
      { new: true }
    );

    if (!viaje) {
      return res.status(404).json({
        success: false,
        message: 'Viaje no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Viaje cancelado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al cancelar viaje',
      error: error.message
    });
  }
};

// Obtener viajes por pasajero
const getViajesByPasajero = async (req, res) => {
  try {
    const viajes = await Viaje.find({ id_pasajero: req.params.id })
      .populate('id_conductor', 'ine licencia_conducir')
      .populate({
        path: 'id_conductor',
        populate: {
          path: 'id_usuario',
          select: 'nombre correo telefono'
        }
      })
      .populate('id_vehiculo', 'marca modelo placa')
      .populate('id_lugar', 'nombre descripcion ubicacion')
      .sort({ creado_en: -1 });

    res.json({
      success: true,
      data: { viajes }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener viajes del pasajero',
      error: error.message
    });
  }
};

// Obtener viajes por conductor
const getViajesByConductor = async (req, res) => {
  try {
    const viajes = await Viaje.find({ id_conductor: req.params.id })
      .populate('id_pasajero', 'nombre correo telefono')
      .populate('id_vehiculo', 'marca modelo placa')
      .populate('id_lugar', 'nombre descripcion ubicacion')
      .sort({ creado_en: -1 });

    res.json({
      success: true,
      data: { viajes }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener viajes del conductor',
      error: error.message
    });
  }
};

// Buscar viajes disponibles
const getViajesDisponibles = async (req, res) => {
  try {
    const { origen, destino, tipo_viaje, fecha_inicio, fecha_fin } = req.query;

    let query = { estado: 'solicitado' };
    
    if (origen) query.origen = new RegExp(origen, 'i');
    if (destino) query.destino = new RegExp(destino, 'i');
    if (tipo_viaje) query.tipo_viaje = tipo_viaje;
    
    if (fecha_inicio && fecha_fin) {
      query.horario_salida = {
        $gte: new Date(fecha_inicio),
        $lte: new Date(fecha_fin)
      };
    }

    const viajes = await Viaje.find(query)
      .populate('id_pasajero', 'nombre telefono')
      .populate('id_lugar', 'nombre descripcion ubicacion')
      .sort({ horario_salida: 1 });

    res.json({
      success: true,
      data: { viajes }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al buscar viajes disponibles',
      error: error.message
    });
  }
};

// Aceptar viaje (conductor)
const aceptarViaje = async (req, res) => {
  try {
    const { id_conductor, id_vehiculo, precio_ofrecido, tiempo_estimado_llegada, mensaje_conductor } = req.body;

    const viaje = await Viaje.findById(req.params.id);
    if (!viaje) {
      return res.status(404).json({
        success: false,
        message: 'Viaje no encontrado'
      });
    }

    if (viaje.estado !== 'solicitado') {
      return res.status(400).json({
        success: false,
        message: 'El viaje no está disponible para aceptar'
      });
    }

    // Crear aceptación
    const aceptacion = new AceptacionViaje({
      id_viaje: viaje._id,
      id_conductor,
      id_vehiculo,
      precio_ofrecido,
      tiempo_estimado_llegada,
      mensaje_conductor,
      estado: 'aceptado',
      fecha_aceptacion: new Date()
    });

    await aceptacion.save();

    // Actualizar viaje
    viaje.id_conductor = id_conductor;
    viaje.id_vehiculo = id_vehiculo;
    viaje.precio_final = precio_ofrecido;
    viaje.estado = 'aceptado';
    await viaje.save();

    res.json({
      success: true,
      message: 'Viaje aceptado exitosamente',
      data: { aceptacion }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al aceptar viaje',
      error: error.message
    });
  }
};

// Obtener estadísticas de viajes
const getViajeStats = async (req, res) => {
  try {
    const totalViajes = await Viaje.countDocuments();
    const viajesSolicitados = await Viaje.countDocuments({ estado: 'solicitado' });
    const viajesAceptados = await Viaje.countDocuments({ estado: 'aceptado' });
    const viajesEnProgreso = await Viaje.countDocuments({ estado: 'en_progreso' });
    const viajesCompletados = await Viaje.countDocuments({ estado: 'completado' });
    const viajesCancelados = await Viaje.countDocuments({ estado: 'cancelado' });

    // Viajes por tipo
    const viajesNormales = await Viaje.countDocuments({ tipo_viaje: 'normal' });
    const viajesTuristicos = await Viaje.countDocuments({ tipo_viaje: 'turístico' });

    // Viajes por mes
    const viajesPorMes = await Viaje.aggregate([
      {
        $group: {
          _id: {
            año: { $year: '$creado_en' },
            mes: { $month: '$creado_en' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.año': -1, '_id.mes': -1 } }
    ]);

    res.json({
      success: true,
      data: {
        total: totalViajes,
        por_estado: {
          solicitados: viajesSolicitados,
          aceptados: viajesAceptados,
          en_progreso: viajesEnProgreso,
          completados: viajesCompletados,
          cancelados: viajesCancelados
        },
        por_tipo: {
          normales: viajesNormales,
          turisticos: viajesTuristicos
        },
        por_mes: viajesPorMes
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
};
