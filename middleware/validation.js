const { body, param, query, validationResult } = require('express-validator');

// Middleware para manejar errores de validación
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Errores de validación',
      errors: errors.array()
    });
  }
  next();
};

// Validaciones para usuarios
const validateUsuario = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  
  body('correo')
    .isEmail()
    .withMessage('Formato de correo inválido')
    .normalizeEmail(),
  
  body('contraseña')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  
  body('telefono')
    .matches(/^[0-9]{10}$/)
    .withMessage('El teléfono debe tener 10 dígitos'),
  
  body('tipo_usuario')
    .optional()
    .isIn(['pasajero', 'conductor', 'administrador'])
    .withMessage('Tipo de usuario inválido'),
  
  handleValidationErrors
];

// Validaciones para conductores
const validateConductor = [
  body('ine')
    .notEmpty()
    .withMessage('El INE es requerido')
    .isLength({ min: 10, max: 20 })
    .withMessage('El INE debe tener entre 10 y 20 caracteres'),
  
  body('licencia_conducir')
    .notEmpty()
    .withMessage('La licencia de conducir es requerida')
    .isLength({ min: 10, max: 20 })
    .withMessage('La licencia debe tener entre 10 y 20 caracteres'),
  
  body('tarjeta_circulacion')
    .notEmpty()
    .withMessage('La tarjeta de circulación es requerida')
    .isLength({ min: 5, max: 20 })
    .withMessage('La tarjeta debe tener entre 5 y 20 caracteres'),
  
  handleValidationErrors
];

// Validaciones para vehículos
const validateVehiculo = [
  body('marca')
    .notEmpty()
    .withMessage('La marca es requerida')
    .isLength({ max: 50 })
    .withMessage('La marca no puede exceder 50 caracteres'),
  
  body('modelo')
    .notEmpty()
    .withMessage('El modelo es requerido')
    .isLength({ max: 50 })
    .withMessage('El modelo no puede exceder 50 caracteres'),
  
  body('año')
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage('El año debe estar entre 1990 y el año actual + 1'),
  
  body('color')
    .notEmpty()
    .withMessage('El color es requerido')
    .isLength({ max: 30 })
    .withMessage('El color no puede exceder 30 caracteres'),
  
  body('puertas')
    .isInt({ min: 2, max: 5 })
    .withMessage('El vehículo debe tener entre 2 y 5 puertas'),
  
  body('pasajeros')
    .isInt({ min: 1, max: 15 })
    .withMessage('El vehículo debe transportar entre 1 y 15 pasajeros'),
  
  body('peso_maximo')
    .isFloat({ min: 100, max: 5000 })
    .withMessage('El peso máximo debe estar entre 100 y 5000 kg'),
  
  body('placa')
    .notEmpty()
    .withMessage('La placa es requerida')
    .isLength({ min: 5, max: 10 })
    .withMessage('La placa debe tener entre 5 y 10 caracteres'),
  
  handleValidationErrors
];

// Validaciones para viajes
const validateViaje = [
  body('origen')
    .notEmpty()
    .withMessage('El origen es requerido')
    .isLength({ max: 100 })
    .withMessage('El origen no puede exceder 100 caracteres'),
  
  body('destino')
    .notEmpty()
    .withMessage('El destino es requerido')
    .isLength({ max: 100 })
    .withMessage('El destino no puede exceder 100 caracteres'),
  
  body('tipo_viaje')
    .isIn(['normal', 'turístico'])
    .withMessage('El tipo de viaje debe ser normal o turístico'),
  
  body('precio_sugerido')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio sugerido no puede ser negativo'),
  
  body('precio_ofrecido_pasajero')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio ofrecido no puede ser negativo'),
  
  body('cupo_maximo')
    .isInt({ min: 1, max: 15 })
    .withMessage('El cupo máximo debe estar entre 1 y 15'),
  
  body('horario_salida')
    .isISO8601()
    .withMessage('Formato de fecha inválido para horario de salida'),
  
  body('hora_llegada_estimada')
    .isISO8601()
    .withMessage('Formato de fecha inválido para hora de llegada'),
  
  handleValidationErrors
];

// Validaciones para lugares turísticos
const validateLugarTuristico = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ max: 100 })
    .withMessage('El nombre no puede exceder 100 caracteres'),
  
  body('descripcion')
    .notEmpty()
    .withMessage('La descripción es requerida')
    .isLength({ max: 1000 })
    .withMessage('La descripción no puede exceder 1000 caracteres'),
  
  body('ubicacion')
    .notEmpty()
    .withMessage('La ubicación es requerida')
    .isLength({ max: 255 })
    .withMessage('La ubicación no puede exceder 255 caracteres'),
  
  body('precio_base')
    .isFloat({ min: 0 })
    .withMessage('El precio base no puede ser negativo'),
  
  handleValidationErrors
];

// Validaciones para pagos
const validatePago = [
  body('monto')
    .isFloat({ min: 0 })
    .withMessage('El monto no puede ser negativo'),
  
  body('metodo_pago')
    .isIn(['efectivo', 'tarjeta', 'transferencia'])
    .withMessage('Método de pago inválido'),
  
  handleValidationErrors
];

// Validaciones para parámetros de ID
const validateObjectId = [
  param('id')
    .isMongoId()
    .withMessage('ID inválido'),
  
  handleValidationErrors
];

// Validaciones para consultas
const validateQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La página debe ser un número mayor a 0'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('El límite debe estar entre 1 y 100'),
  
  query('estado')
    .optional()
    .isIn(['activo', 'inactivo', 'suspendido'])
    .withMessage('Estado inválido'),
  
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateUsuario,
  validateConductor,
  validateVehiculo,
  validateViaje,
  validateLugarTuristico,
  validatePago,
  validateObjectId,
  validateQuery
};
