const mongoose = require('mongoose');

const pagoSchema = new mongoose.Schema({
  id_viaje: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Viaje',
    required: [true, 'El ID del viaje es requerido']
  },
  id_usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El ID del usuario es requerido']
  },
  id_conductor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conductor',
    default: null
  },
  monto: {
    type: Number,
    required: [true, 'El monto es requerido'],
    min: [0, 'El monto no puede ser negativo']
  },
  metodo_pago: {
    type: String,
    enum: ['efectivo', 'tarjeta', 'transferencia'],
    required: [true, 'El método de pago es requerido']
  },
  estado: {
    type: String,
    enum: ['pendiente', 'procesando', 'completado', 'fallido', 'reembolsado'],
    default: 'pendiente'
  },
  numero_transaccion: {
    type: String,
    unique: true,
    sparse: true
  },
  datos_tarjeta: {
    ultimos_digitos: String,
    tipo_tarjeta: String,
    banco: String
  },
  comision_plataforma: {
    type: Number,
    min: [0, 'La comisión no puede ser negativa'],
    default: 0
  },
  monto_conductor: {
    type: Number,
    min: [0, 'El monto del conductor no puede ser negativo']
  },
  fecha_pago: {
    type: Date
  },
  fecha_confirmacion: {
    type: Date
  },
  fecha_reembolso: {
    type: Date
  },
  motivo_reembolso: {
    type: String,
    maxlength: [500, 'El motivo de reembolso no puede exceder 500 caracteres']
  },
  evidencia_pago: {
    url_imagen: String,
    descripcion: String
  },
  notas_pago: {
    type: String,
    maxlength: [500, 'Las notas no pueden exceder 500 caracteres']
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
pagoSchema.pre('findOneAndUpdate', function() {
  this.set({ actualizado_en: new Date() });
});

// Generar número de transacción único
pagoSchema.pre('save', function(next) {
  if (this.metodo_pago !== 'efectivo' && !this.numero_transaccion) {
    this.numero_transaccion = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Pago', pagoSchema);
