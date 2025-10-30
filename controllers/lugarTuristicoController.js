const LugarTuristico = require('../models/LugarTuristico');

// Obtener todos los lugares turísticos
const getLugaresTuristicos = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status;
    const nombre = req.query.nombre;
    const ubicacion = req.query.ubicacion;

    let query = {};
    if (status) query.status = status;
    if (nombre) query.nombre = new RegExp(nombre, 'i');
    if (ubicacion) query.ubicacion = new RegExp(ubicacion, 'i');

    const lugares = await LugarTuristico.find(query)
      .sort({ creado_en: -1 })
      .skip(skip)
      .limit(limit);

    const total = await LugarTuristico.countDocuments(query);

    res.json({
      success: true,
      data: {
        lugares,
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
      message: 'Error al obtener lugares turísticos',
      error: error.message
    });
  }
};

// Obtener lugar turístico por ID
const getLugarTuristicoById = async (req, res) => {
  try {
    const lugar = await LugarTuristico.findById(req.params.id);

    if (!lugar) {
      return res.status(404).json({
        success: false,
        message: 'Lugar turístico no encontrado'
      });
    }

    res.json({
      success: true,
      data: { lugar }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener lugar turístico',
      error: error.message
    });
  }
};

// Crear lugar turístico
const createLugarTuristico = async (req, res) => {
  try {
    const {
      nombre,
      descripcion,
      ubicacion,
      precio_base,
      coordenadas,
      imagenes,
      actividades,
      horarios
    } = req.body;

    const lugar = new LugarTuristico({
      nombre,
      descripcion,
      ubicacion,
      precio_base,
      coordenadas,
      imagenes,
      actividades,
      horarios
    });

    await lugar.save();

    res.status(201).json({
      success: true,
      message: 'Lugar turístico creado exitosamente',
      data: { lugar }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al crear lugar turístico',
      error: error.message
    });
  }
};

// Actualizar lugar turístico
const updateLugarTuristico = async (req, res) => {
  try {
    const {
      nombre,
      descripcion,
      ubicacion,
      precio_base,
      coordenadas,
      imagenes,
      actividades,
      horarios,
      status
    } = req.body;

    const updateData = {};
    if (nombre) updateData.nombre = nombre;
    if (descripcion) updateData.descripcion = descripcion;
    if (ubicacion) updateData.ubicacion = ubicacion;
    if (precio_base !== undefined) updateData.precio_base = precio_base;
    if (coordenadas) updateData.coordenadas = coordenadas;
    if (imagenes) updateData.imagenes = imagenes;
    if (actividades) updateData.actividades = actividades;
    if (horarios) updateData.horarios = horarios;
    if (status) updateData.status = status;

    const lugar = await LugarTuristico.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!lugar) {
      return res.status(404).json({
        success: false,
        message: 'Lugar turístico no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Lugar turístico actualizado exitosamente',
      data: { lugar }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al actualizar lugar turístico',
      error: error.message
    });
  }
};

// Eliminar lugar turístico
const deleteLugarTuristico = async (req, res) => {
  try {
    const lugar = await LugarTuristico.findByIdAndUpdate(
      req.params.id,
      { status: 'inactivo' },
      { new: true }
    );

    if (!lugar) {
      return res.status(404).json({
        success: false,
        message: 'Lugar turístico no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Lugar turístico eliminado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar lugar turístico',
      error: error.message
    });
  }
};

// Buscar lugares turísticos
const searchLugaresTuristicos = async (req, res) => {
  try {
    const { query, ubicacion, precio_min, precio_max } = req.query;

    let searchQuery = { status: 'activo' };

    if (query) {
      searchQuery.$or = [
        { nombre: new RegExp(query, 'i') },
        { descripcion: new RegExp(query, 'i') },
        { ubicacion: new RegExp(query, 'i') }
      ];
    }

    if (ubicacion) {
      searchQuery.ubicacion = new RegExp(ubicacion, 'i');
    }

    if (precio_min || precio_max) {
      searchQuery.precio_base = {};
      if (precio_min) searchQuery.precio_base.$gte = parseFloat(precio_min);
      if (precio_max) searchQuery.precio_base.$lte = parseFloat(precio_max);
    }

    const lugares = await LugarTuristico.find(searchQuery)
      .sort({ precio_base: 1 });

    res.json({
      success: true,
      data: { lugares }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al buscar lugares turísticos',
      error: error.message
    });
  }
};

// Obtener lugares turísticos populares
const getLugaresPopulares = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;

    const lugares = await LugarTuristico.find({ status: 'activo' })
      .sort({ precio_base: 1 })
      .limit(limit);

    res.json({
      success: true,
      data: { lugares }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener lugares populares',
      error: error.message
    });
  }
};

// Obtener estadísticas de lugares turísticos
const getLugarTuristicoStats = async (req, res) => {
  try {
    const totalLugares = await LugarTuristico.countDocuments();
    const lugaresActivos = await LugarTuristico.countDocuments({ status: 'activo' });
    const lugaresInactivos = await LugarTuristico.countDocuments({ status: 'inactivo' });
    const lugaresCerrados = await LugarTuristico.countDocuments({ status: 'temporalmente_cerrado' });

    // Precio promedio
    const precioPromedio = await LugarTuristico.aggregate([
      { $match: { status: 'activo' } },
      { $group: { _id: null, promedio: { $avg: '$precio_base' } } }
    ]);

    // Lugares por ubicación
    const lugaresPorUbicacion = await LugarTuristico.aggregate([
      { $group: { _id: '$ubicacion', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        total: totalLugares,
        activos: lugaresActivos,
        inactivos: lugaresInactivos,
        cerrados: lugaresCerrados,
        precio_promedio: precioPromedio[0]?.promedio || 0,
        por_ubicacion: lugaresPorUbicacion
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
  getLugaresTuristicos,
  getLugarTuristicoById,
  createLugarTuristico,
  updateLugarTuristico,
  deleteLugarTuristico,
  searchLugaresTuristicos,
  getLugaresPopulares,
  getLugarTuristicoStats
};
