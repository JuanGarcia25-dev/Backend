const mongoose = require('mongoose');

const vehiculoSchema = new mongoose.Schema({
  id_conductor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conductor',
    required: [true, 'El ID del conductor es requerido']
  },
  marca: {
    type: String,
    required: [true, 'La marca es requerida'],
    trim: true,
    maxlength: [50, 'La marca no puede exceder 50 caracteres']
  },
  modelo: {
    type: String,
    required: [true, 'El modelo es requerido'],
    trim: true,
    maxlength: [50, 'El modelo no puede exceder 50 caracteres']
  },
  año: {
    type: Number,
    required: [true, 'El año es requerido'],
    min: [1990, 'El año debe ser mayor a 1990'],
    max: [new Date().getFullYear() + 1, 'El año no puede ser mayor al año actual + 1']
  },
  color: {
    type: String,
    required: [true, 'El color es requerido'],
    trim: true,
    maxlength: [30, 'El color no puede exceder 30 caracteres']
  },
  puertas: {
    type: Number,
    required: [true, 'El número de puertas es requerido'],
    min: [2, 'El vehículo debe tener al menos 2 puertas'],
    max: [5, 'El vehículo no puede tener más de 5 puertas']
  },
  pasajeros: {
    type: Number,
    required: [true, 'El número de pasajeros es requerido'],
    min: [1, 'El vehículo debe transportar al menos 1 pasajero'],
    max: [15, 'El vehículo no puede transportar más de 15 pasajeros']
  },
  peso_maximo: {
    type: Number,
    required: [true, 'El peso máximo es requerido'],
    min: [100, 'El peso máximo debe ser al menos 100 kg'],
    max: [5000, 'El peso máximo no puede exceder 5000 kg']
  },
  placa: {
    type: String,
    required: [true, 'La placa es requerida'],
    unique: true,
    trim: true,
    uppercase: true
  },
  status: {
    type: String,
    enum: ['activo', 'inactivo', 'en_mantenimiento'],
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
vehiculoSchema.pre('findOneAndUpdate', function() {
  this.set({ actualizado_en: new Date() });
});

module.exports = mongoose.model('Vehiculo', vehiculoSchema);
