const mongoose = require('mongoose');

const conductorSchema = new mongoose.Schema({
  id_usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El ID del usuario es requerido'],
    unique: true
  },
  ine: {
    type: String,
    required: [true, 'El INE es requerido'],
    unique: true,
    trim: true,
    uppercase: true
  },
  licencia_conducir: {
    type: String,
    required: [true, 'La licencia de conducir es requerida'],
    unique: true,
    trim: true,
    uppercase: true
  },
  tarjeta_circulacion: {
    type: String,
    required: [true, 'La tarjeta de circulación es requerida'],
    unique: true,
    trim: true,
    uppercase: true
  },
  calificacion: {
    type: Number,
    min: [0, 'La calificación no puede ser menor a 0'],
    max: [5, 'La calificación no puede ser mayor a 5'],
    default: 0
  },
  total_viajes: {
    type: Number,
    default: 0
  },
  total_calificaciones: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['activo', 'inactivo', 'suspendido', 'pendiente_verificacion'],
    default: 'pendiente_verificacion'
  },
  fecha_verificacion: {
    type: Date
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
conductorSchema.pre('findOneAndUpdate', function() {
  this.set({ actualizado_en: new Date() });
});

// Método para calcular calificación promedio
conductorSchema.methods.actualizarCalificacion = function(nuevaCalificacion) {
  this.total_calificaciones += 1;
  this.calificacion = ((this.calificacion * (this.total_calificaciones - 1)) + nuevaCalificacion) / this.total_calificaciones;
  return this.save();
};

module.exports = mongoose.model('Conductor', conductorSchema);
