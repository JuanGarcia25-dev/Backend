const mongoose = require('mongoose');

const aceptacionViajeSchema = new mongoose.Schema({
  id_viaje: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Viaje',
    required: [true, 'El ID del viaje es requerido']
  },
  id_conductor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conductor',
    required: [true, 'El ID del conductor es requerido']
  },
  id_vehiculo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehiculo',
    required: [true, 'El ID del vehículo es requerido']
  },
  estado: {
    type: String,
    enum: ['pendiente', 'aceptado', 'rechazado', 'cancelado'],
    default: 'pendiente'
  },
  precio_ofrecido: {
    type: Number,
    min: [0, 'El precio ofrecido no puede ser negativo']
  },
  tiempo_estimado_llegada: {
    type: Number, // en minutos
    min: [0, 'El tiempo estimado no puede ser negativo']
  },
  mensaje_conductor: {
    type: String,
    maxlength: [500, 'El mensaje no puede exceder 500 caracteres']
  },
  fecha_aceptacion: {
    type: Date
  },
  fecha_rechazo: {
    type: Date
  },
  motivo_rechazo: {
    type: String,
    maxlength: [500, 'El motivo de rechazo no puede exceder 500 caracteres']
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

// Índice compuesto para evitar duplicados
aceptacionViajeSchema.index({ id_viaje: 1, id_conductor: 1 }, { unique: true });

// Actualizar fecha de modificación
aceptacionViajeSchema.pre('findOneAndUpdate', function() {
  this.set({ actualizado_en: new Date() });
});

module.exports = mongoose.model('AceptacionViaje', aceptacionViajeSchema);
