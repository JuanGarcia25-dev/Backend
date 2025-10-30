const Pago = require('../models/Pago');
const Viaje = require('../models/Viaje');

// Obtener todos los pagos
const getPagos = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const estado = req.query.estado;
    const metodo_pago = req.query.metodo_pago;
    const fecha_inicio = req.query.fecha_inicio;
    const fecha_fin = req.query.fecha_fin;

    let query = {};
    if (estado) query.estado = estado;
    if (metodo_pago) query.metodo_pago = metodo_pago;
    
    if (fecha_inicio && fecha_fin) {
      query.creado_en = {
        $gte: new Date(fecha_inicio),
        $lte: new Date(fecha_fin)
      };
    }

    const pagos = await Pago.find(query)
      .populate('id_viaje', 'origen destino tipo_viaje')
      .populate('id_usuario', 'nombre correo telefono')
      .populate('id_conductor', 'ine licencia_conducir')
      .populate({
        path: 'id_conductor',
        populate: {
          path: 'id_usuario',
          select: 'nombre correo telefono'
        }
      })
      .sort({ creado_en: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Pago.countDocuments(query);

    res.json({
      success: true,
      data: {
        pagos,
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
      message: 'Error al obtener pagos',
      error: error.message
    });
  }
};

// Obtener pago por ID
const getPagoById = async (req, res) => {
  try {
    const pago = await Pago.findById(req.params.id)
      .populate('id_viaje', 'origen destino tipo_viaje')
      .populate('id_usuario', 'nombre correo telefono')
      .populate('id_conductor', 'ine licencia_conducir')
      .populate({
        path: 'id_conductor',
        populate: {
          path: 'id_usuario',
          select: 'nombre correo telefono'
        }
      });

    if (!pago) {
      return res.status(404).json({
        success: false,
        message: 'Pago no encontrado'
      });
    }

    res.json({
      success: true,
      data: { pago }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener pago',
      error: error.message
    });
  }
};

// Crear pago
const createPago = async (req, res) => {
  try {
    const {
      id_viaje,
      monto,
      metodo_pago,
      datos_tarjeta,
      evidencia_pago,
      notas_pago
    } = req.body;

    // Verificar que el viaje existe
    const viaje = await Viaje.findById(id_viaje);
    if (!viaje) {
      return res.status(404).json({
        success: false,
        message: 'Viaje no encontrado'
      });
    }

    // Calcular comisión de la plataforma (5%)
    const comision_plataforma = monto * 0.05;
    const monto_conductor = monto - comision_plataforma;

    const pago = new Pago({
      id_viaje,
      id_usuario: req.user._id,
      id_conductor: viaje.id_conductor,
      monto,
      metodo_pago,
      datos_tarjeta,
      comision_plataforma,
      monto_conductor,
      evidencia_pago,
      notas_pago,
      estado: metodo_pago === 'efectivo' ? 'completado' : 'pendiente'
    });

    await pago.save();

    // Si es efectivo, actualizar fecha de pago
    if (metodo_pago === 'efectivo') {
      pago.fecha_pago = new Date();
      pago.fecha_confirmacion = new Date();
      await pago.save();
    }

    const pagoCompleto = await Pago.findById(pago._id)
      .populate('id_viaje', 'origen destino tipo_viaje')
      .populate('id_usuario', 'nombre correo telefono');

    res.status(201).json({
      success: true,
      message: 'Pago creado exitosamente',
      data: { pago: pagoCompleto }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al crear pago',
      error: error.message
    });
  }
};

// Actualizar estado de pago
const updatePagoEstado = async (req, res) => {
  try {
    const { estado, motivo_reembolso } = req.body;

    const pago = await Pago.findById(req.params.id);
    if (!pago) {
      return res.status(404).json({
        success: false,
        message: 'Pago no encontrado'
      });
    }

    pago.estado = estado;
    
    if (estado === 'completado') {
      pago.fecha_confirmacion = new Date();
    }
    
    if (estado === 'reembolsado') {
      pago.fecha_reembolso = new Date();
      pago.motivo_reembolso = motivo_reembolso;
    }

    await pago.save();

    res.json({
      success: true,
      message: 'Estado de pago actualizado exitosamente',
      data: { pago }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar estado de pago',
      error: error.message
    });
  }
};

// Obtener pagos por usuario
const getPagosByUsuario = async (req, res) => {
  try {
    const pagos = await Pago.find({ id_usuario: req.params.id })
      .populate('id_viaje', 'origen destino tipo_viaje')
      .populate('id_conductor', 'ine licencia_conducir')
      .populate({
        path: 'id_conductor',
        populate: {
          path: 'id_usuario',
          select: 'nombre correo telefono'
        }
      })
      .sort({ creado_en: -1 });

    res.json({
      success: true,
      data: { pagos }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener pagos del usuario',
      error: error.message
    });
  }
};

// Obtener pagos por conductor
const getPagosByConductor = async (req, res) => {
  try {
    const pagos = await Pago.find({ id_conductor: req.params.id })
      .populate('id_viaje', 'origen destino tipo_viaje')
      .populate('id_usuario', 'nombre correo telefono')
      .sort({ creado_en: -1 });

    res.json({
      success: true,
      data: { pagos }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener pagos del conductor',
      error: error.message
    });
  }
};

// Obtener pagos por viaje
const getPagosByViaje = async (req, res) => {
  try {
    const pagos = await Pago.find({ id_viaje: req.params.id })
      .populate('id_usuario', 'nombre correo telefono')
      .sort({ creado_en: -1 });

    res.json({
      success: true,
      data: { pagos }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener pagos del viaje',
      error: error.message
    });
  }
};

// Procesar pago con tarjeta
const procesarPagoTarjeta = async (req, res) => {
  try {
    const { numero_tarjeta, cvv, fecha_vencimiento, nombre_titular } = req.body;

    // Aquí se integraría con un procesador de pagos real como Stripe, PayPal, etc.
    // Por ahora simulamos el proceso
    
    const pago = await Pago.findById(req.params.id);
    if (!pago) {
      return res.status(404).json({
        success: false,
        message: 'Pago no encontrado'
      });
    }

    if (pago.metodo_pago !== 'tarjeta') {
      return res.status(400).json({
        success: false,
        message: 'Este pago no es con tarjeta'
      });
    }

    // Simular procesamiento
    const procesamientoExitoso = Math.random() > 0.1; // 90% de éxito

    if (procesamientoExitoso) {
      pago.estado = 'completado';
      pago.fecha_pago = new Date();
      pago.fecha_confirmacion = new Date();
      pago.datos_tarjeta = {
        ultimos_digitos: numero_tarjeta.slice(-4),
        tipo_tarjeta: numero_tarjeta.startsWith('4') ? 'Visa' : 'Mastercard',
        banco: 'Banco Ejemplo'
      };
      await pago.save();

      res.json({
        success: true,
        message: 'Pago procesado exitosamente',
        data: { pago }
      });
    } else {
      pago.estado = 'fallido';
      await pago.save();

      res.status(400).json({
        success: false,
        message: 'Error al procesar el pago'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al procesar pago',
      error: error.message
    });
  }
};

// Obtener estadísticas de pagos
const getPagoStats = async (req, res) => {
  try {
    const totalPagos = await Pago.countDocuments();
    const pagosCompletados = await Pago.countDocuments({ estado: 'completado' });
    const pagosPendientes = await Pago.countDocuments({ estado: 'pendiente' });
    const pagosFallidos = await Pago.countDocuments({ estado: 'fallido' });
    const pagosReembolsados = await Pago.countDocuments({ estado: 'reembolsado' });

    // Ingresos totales
    const ingresosTotales = await Pago.aggregate([
      { $match: { estado: 'completado' } },
      { $group: { _id: null, total: { $sum: '$monto' } } }
    ]);

    // Comisiones totales
    const comisionesTotales = await Pago.aggregate([
      { $match: { estado: 'completado' } },
      { $group: { _id: null, total: { $sum: '$comision_plataforma' } } }
    ]);

    // Pagos por método
    const pagosPorMetodo = await Pago.aggregate([
      { $group: { _id: '$metodo_pago', count: { $sum: 1 } } }
    ]);

    // Pagos por mes
    const pagosPorMes = await Pago.aggregate([
      {
        $group: {
          _id: {
            año: { $year: '$creado_en' },
            mes: { $month: '$creado_en' }
          },
          count: { $sum: 1 },
          total: { $sum: '$monto' }
        }
      },
      { $sort: { '_id.año': -1, '_id.mes': -1 } }
    ]);

    res.json({
      success: true,
      data: {
        total: totalPagos,
        completados: pagosCompletados,
        pendientes: pagosPendientes,
        fallidos: pagosFallidos,
        reembolsados: pagosReembolsados,
        ingresos_totales: ingresosTotales[0]?.total || 0,
        comisiones_totales: comisionesTotales[0]?.total || 0,
        por_metodo: pagosPorMetodo,
        por_mes: pagosPorMes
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
  getPagos,
  getPagoById,
  createPago,
  updatePagoEstado,
  getPagosByUsuario,
  getPagosByConductor,
  getPagosByViaje,
  procesarPagoTarjeta,
  getPagoStats
};
