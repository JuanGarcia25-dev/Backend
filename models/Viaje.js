const mongoose = require('mongoose');

const viajeSchema = new mongoose.Schema({
  id_pasajero: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El ID del pasajero es requerido']
  },
  id_conductor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conductor',
    default: null
  },
  id_vehiculo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehiculo',
    default: null
  },
  id_lugar: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LugarTuristico',
    default: null
  },
  origen: {
    type: String,
    required: [true, 'El origen es requerido'],
    trim: true,
    maxlength: [100, 'El origen no puede exceder 100 caracteres']
  },
  destino: {
    type: String,
    required: [true, 'El destino es requerido'],
    trim: true,
    maxlength: [100, 'El destino no puede exceder 100 caracteres']
  },
  tipo_viaje: {
    type: String,
    enum: ['normal', 'turístico'],
    required: [true, 'El tipo de viaje es requerido']
  },
  precio_sugerido: {
    type: Number,
    min: [0, 'El precio sugerido no puede ser negativo']
  },
  precio_ofrecido_pasajero: {
    type: Number,
    min: [0, 'El precio ofrecido no puede ser negativo']
  },
  precio_final: {
    type: Number,
    min: [0, 'El precio final no puede ser negativo']
  },
  estado: {
    type: String,
    enum: ['solicitado', 'aceptado', 'en_progreso', 'completado', 'cancelado'],
    default: 'solicitado'
  },
  cupo_maximo: {
    type: Number,
    required: [true, 'El cupo máximo es requerido'],
    min: [1, 'El cupo máximo debe ser al menos 1'],
    max: [15, 'El cupo máximo no puede exceder 15']
  },
  pasajeros_actuales: {
    type: Number,
    default: 0,
    min: [0, 'Los pasajeros actuales no pueden ser negativos']
  },
  horario_salida: {
    type: Date,
    required: [true, 'El horario de salida es requerido']
  },
  hora_llegada_estimada: {
    type: Date,
    required: [true, 'La hora de llegada estimada es requerida']
  },
  hora_llegada_real: {
    type: Date
  },
  coordenadas_origen: {
    latitud: Number,
    longitud: Number
  },
  coordenadas_destino: {
    latitud: Number,
    longitud: Number
  },
  distancia_km: {
    type: Number,
    min: [0, 'La distancia no puede ser negativa']
  },
  duracion_estimada_minutos: {
    type: Number,
    min: [0, 'La duración no puede ser negativa']
  },
  notas_pasajero: {
    type: String,
    maxlength: [500, 'Las notas no pueden exceder 500 caracteres']
  },
  notas_conductor: {
    type: String,
    maxlength: [500, 'Las notas no pueden exceder 500 caracteres']
  },
  calificacion_pasajero: {
    type: Number,
    min: [1, 'La calificación debe ser al menos 1'],
    max: [5, 'La calificación no puede ser mayor a 5']
  },
  calificacion_conductor: {
    type: Number,
    min: [1, 'La calificación debe ser al menos 1'],
    max: [5, 'La calificación no puede ser mayor a 5']
  },
  comentarios_pasajero: {
    type: String,
    maxlength: [500, 'Los comentarios no pueden exceder 500 caracteres']
  },
  comentarios_conductor: {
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

// Validar que los pasajeros actuales no excedan el cupo máximo
viajeSchema.pre('save', function(next) {
  if (this.pasajeros_actuales > this.cupo_maximo) {
    return next(new Error('Los pasajeros actuales no pueden exceder el cupo máximo'));
  }
  next();
});

// Actualizar fecha de modificación
viajeSchema.pre('findOneAndUpdate', function() {
  this.set({ actualizado_en: new Date() });
});

module.exports = mongoose.model('Viaje', viajeSchema);
