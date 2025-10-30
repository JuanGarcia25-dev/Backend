const mongoose = require('mongoose');

const lugarTuristicoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es requerido'],
    trim: true,
    maxlength: [100, 'El nombre no puede exceder 100 caracteres']
  },
  descripcion: {
    type: String,
    required: [true, 'La descripción es requerida'],
    trim: true,
    maxlength: [1000, 'La descripción no puede exceder 1000 caracteres']
  },
  ubicacion: {
    type: String,
    required: [true, 'La ubicación es requerida'],
    trim: true,
    maxlength: [255, 'La ubicación no puede exceder 255 caracteres']
  },
  precio_base: {
    type: Number,
    required: [true, 'El precio base es requerido'],
    min: [0, 'El precio base no puede ser negativo']
  },
  coordenadas: {
    latitud: {
      type: Number,
      min: [-90, 'La latitud debe estar entre -90 y 90'],
      max: [90, 'La latitud debe estar entre -90 y 90']
    },
    longitud: {
      type: Number,
      min: [-180, 'La longitud debe estar entre -180 y 180'],
      max: [180, 'La longitud debe estar entre -180 y 180']
    }
  },
  imagenes: [{
    url: String,
    descripcion: String
  }],
  actividades: [{
    type: String,
    trim: true
  }],
  horarios: {
    apertura: String,
    cierre: String,
    dias_semana: [String]
  },
  status: {
    type: String,
    enum: ['activo', 'inactivo', 'temporalmente_cerrado'],
    default: 'activo'
  },
  creado_en: {
    type: Date,
    default: Date.now
  },
  actualizado_en: {
    type: Date,
    default: Date.now
  }
});

// Actualizar fecha de modificación
lugarTuristicoSchema.pre('findOneAndUpdate', function() {
  this.set({ actualizado_en: new Date() });
});

module.exports = mongoose.model('LugarTuristico', lugarTuristicoSchema);
