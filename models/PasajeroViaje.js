const mongoose = require('mongoose');

const pasajeroViajeSchema = new mongoose.Schema({
  id_viaje: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Viaje',
    required: [true, 'El ID del viaje es requerido']
  },
  id_pasajero: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El ID del pasajero es requerido']
  },
  estado: {
    type: String,
    enum: ['pendiente', 'confirmado', 'cancelado', 'completado'],
    default: 'pendiente'
  },
  fecha_reserva: {
    type: Date,
    default: Date.now
  },
  fecha_cancelacion: {
    type: Date
  },
  motivo_cancelacion: {
    type: String,
    maxlength: [500, 'El motivo de cancelación no puede exceder 500 caracteres']
  },
  precio_pagado: {
    type: Number,
    min: [0, 'El precio pagado no puede ser negativo']
  },
  metodo_pago: {
    type: String,
    enum: ['efectivo', 'tarjeta', 'transferencia']
  },
  notas_pasajero: {
    type: String,
    maxlength: [500, 'Las notas no pueden exceder 500 caracteres']
  },
  calificacion_viaje: {
    type: Number,
    min: [1, 'La calificación debe ser al menos 1'],
    max: [5, 'La calificación no puede ser mayor a 5']
  },
  comentarios_viaje: {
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
pasajeroViajeSchema.index({ id_viaje: 1, id_pasajero: 1 }, { unique: true });

// Actualizar fecha de modificación
pasajeroViajeSchema.pre('findOneAndUpdate', function() {
  this.set({ actualizado_en: new Date() });
});

module.exports = mongoose.model('PasajeroViaje', pasajeroViajeSchema);
