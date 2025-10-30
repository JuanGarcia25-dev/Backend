const Vehiculo = require('../models/Vehiculo');
const Conductor = require('../models/Conductor');

// Obtener todos los vehículos
const getVehiculos = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status;
    const marca = req.query.marca;

    let query = {};
    if (status) query.status = status;
    if (marca) query.marca = new RegExp(marca, 'i');

    const vehiculos = await Vehiculo.find(query)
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

    const total = await Vehiculo.countDocuments(query);

    res.json({
      success: true,
      data: {
        vehiculos,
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
      message: 'Error al obtener vehículos',
      error: error.message
    });
  }
};

// Obtener vehículo por ID
const getVehiculoById = async (req, res) => {
  try {
    const vehiculo = await Vehiculo.findById(req.params.id)
      .populate('id_conductor', 'ine licencia_conducir')
      .populate({
        path: 'id_conductor',
        populate: {
          path: 'id_usuario',
          select: 'nombre correo telefono'
        }
      });

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado'
      });
    }

    res.json({
      success: true,
      data: { vehiculo }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener vehículo',
      error: error.message
    });
  }
};

// Crear vehículo
const createVehiculo = async (req, res) => {
  try {
    const {
      id_conductor,
      marca,
      modelo,
      año,
      color,
      puertas,
      pasajeros,
      peso_maximo,
      placa
    } = req.body;

    // Verificar si el conductor existe
    const conductor = await Conductor.findById(id_conductor);
    if (!conductor) {
      return res.status(404).json({
        success: false,
        message: 'Conductor no encontrado'
      });
    }

    // Crear vehículo
    const vehiculo = new Vehiculo({
      id_conductor,
      marca,
      modelo,
      año,
      color,
      puertas,
      pasajeros,
      peso_maximo,
      placa
    });

    await vehiculo.save();

    const vehiculoConConductor = await Vehiculo.findById(vehiculo._id)
      .populate('id_conductor', 'ine licencia_conducir')
      .populate({
        path: 'id_conductor',
        populate: {
          path: 'id_usuario',
          select: 'nombre correo telefono'
        }
      });

    res.status(201).json({
      success: true,
      message: 'Vehículo creado exitosamente',
      data: { vehiculo: vehiculoConConductor }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al crear vehículo',
      error: error.message
    });
  }
};

// Actualizar vehículo
const updateVehiculo = async (req, res) => {
  try {
    const {
      marca,
      modelo,
      año,
      color,
      puertas,
      pasajeros,
      peso_maximo,
      placa,
      status
    } = req.body;

    const updateData = {};
    if (marca) updateData.marca = marca;
    if (modelo) updateData.modelo = modelo;
    if (año) updateData.año = año;
    if (color) updateData.color = color;
    if (puertas) updateData.puertas = puertas;
    if (pasajeros) updateData.pasajeros = pasajeros;
    if (peso_maximo) updateData.peso_maximo = peso_maximo;
    if (placa) updateData.placa = placa;
    if (status) updateData.status = status;

    const vehiculo = await Vehiculo.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('id_conductor', 'ine licencia_conducir')
     .populate({
       path: 'id_conductor',
       populate: {
         path: 'id_usuario',
         select: 'nombre correo telefono'
       }
     });

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Vehículo actualizado exitosamente',
      data: { vehiculo }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar vehículo',
      error: error.message
    });
  }
};

// Eliminar vehículo
const deleteVehiculo = async (req, res) => {
  try {
    const vehiculo = await Vehiculo.findByIdAndUpdate(
      req.params.id,
      { status: 'inactivo' },
      { new: true }
    );

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Vehículo eliminado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar vehículo',
      error: error.message
    });
  }
};

// Obtener vehículos por conductor
const getVehiculosByConductor = async (req, res) => {
  try {
    const vehiculos = await Vehiculo.find({ id_conductor: req.params.id })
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
      data: { vehiculos }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener vehículos del conductor',
      error: error.message
    });
  }
};

// Buscar vehículos disponibles
const getVehiculosDisponibles = async (req, res) => {
  try {
    const { pasajeros, peso } = req.query;

    let query = { status: 'activo' };
    
    if (pasajeros) {
      query.pasajeros = { $gte: parseInt(pasajeros) };
    }
    
    if (peso) {
      query.peso_maximo = { $gte: parseFloat(peso) };
    }

    const vehiculos = await Vehiculo.find(query)
      .populate('id_conductor', 'ine licencia_conducir calificacion')
      .populate({
        path: 'id_conductor',
        populate: {
          path: 'id_usuario',
          select: 'nombre telefono'
        }
      })
      .sort({ 'id_conductor.calificacion': -1 });

    res.json({
      success: true,
      data: { vehiculos }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al buscar vehículos disponibles',
      error: error.message
    });
  }
};

// Obtener estadísticas de vehículos
const getVehiculoStats = async (req, res) => {
  try {
    const totalVehiculos = await Vehiculo.countDocuments();
    const vehiculosActivos = await Vehiculo.countDocuments({ status: 'activo' });
    const vehiculosInactivos = await Vehiculo.countDocuments({ status: 'inactivo' });
    const vehiculosMantenimiento = await Vehiculo.countDocuments({ status: 'en_mantenimiento' });

    // Vehículos por marca
    const vehiculosPorMarca = await Vehiculo.aggregate([
      { $group: { _id: '$marca', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Vehículos por año
    const vehiculosPorAño = await Vehiculo.aggregate([
      { $group: { _id: '$año', count: { $sum: 1 } } },
      { $sort: { _id: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        total: totalVehiculos,
        activos: vehiculosActivos,
        inactivos: vehiculosInactivos,
        en_mantenimiento: vehiculosMantenimiento,
        por_marca: vehiculosPorMarca,
        por_año: vehiculosPorAño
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
  getVehiculos,
  getVehiculoById,
  createVehiculo,
  updateVehiculo,
  deleteVehiculo,
  getVehiculosByConductor,
  getVehiculosDisponibles,
  getVehiculoStats
};
