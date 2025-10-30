const mongoose = require('mongoose');

const ofertaViajeSchema = new mongoose.Schema({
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
  precio_oferta: {
    type: Number,
    required: [true, 'El precio de la oferta es requerido'],
    min: [0, 'El precio de la oferta no puede ser negativo']
  },
  estado: {
    type: String,
    enum: ['pendiente', 'aceptada', 'rechazada', 'cancelada'],
    default: 'pendiente'
  },
  tiempo_estimado_llegada: {
    type: Number, // en minutos
    min: [0, 'El tiempo estimado no puede ser negativo']
  },
  mensaje_oferta: {
    type: String,
    maxlength: [500, 'El mensaje no puede exceder 500 caracteres']
  },
  fecha_oferta: {
    type: Date,
    default: Date.now
  },
  fecha_respuesta: {
    type: Date
  },
  respuesta_pasajero: {
    type: String,
    enum: ['aceptada', 'rechazada', 'pendiente']
  },
  comentarios_respuesta: {
    type: String,
    maxlength: [500, 'Los comentarios no pueden exceder 500 caracteres']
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
ofertaViajeSchema.index({ id_viaje: 1, id_conductor: 1 }, { unique: true });

// Actualizar fecha de modificación
ofertaViajeSchema.pre('findOneAndUpdate', function() {
  this.set({ actualizado_en: new Date() });
});

module.exports = mongoose.model('OfertaViaje', ofertaViajeSchema);
