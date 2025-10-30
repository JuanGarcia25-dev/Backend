// Middleware para manejo de errores
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log del error
  console.error(err);

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = {
      message,
      statusCode: 400
    };
  }

  // Error de duplicado de Mongoose
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `${field} ya existe en la base de datos`;
    error = {
      message,
      statusCode: 400
    };
  }

  // Error de ObjectId inválido
  if (err.name === 'CastError') {
    const message = 'Recurso no encontrado';
    error = {
      message,
      statusCode: 404
    };
  }

  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token inválido';
    error = {
      message,
      statusCode: 401
    };
  }

  // Error de JWT expirado
  if (err.name === 'TokenExpiredError') {
    const message = 'Token expirado';
    error = {
      message,
      statusCode: 401
    };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// Middleware para manejar rutas no encontradas
const notFound = (req, res, next) => {
  const error = new Error(`Ruta no encontrada - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

// Middleware para manejar errores de CORS
const corsErrorHandler = (err, req, res, next) => {
  if (err.message === 'CORS') {
    return res.status(403).json({
      success: false,
      message: 'CORS: Origen no permitido'
    });
  }
  next(err);
};

// Middleware para manejar errores de límite de tamaño
const limitErrorHandler = (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: 'Archivo demasiado grande'
    });
  }
  next(err);
};

// Middleware para manejar errores de timeout
const timeoutErrorHandler = (err, req, res, next) => {
  if (err.code === 'ETIMEDOUT') {
    return res.status(408).json({
      success: false,
      message: 'Tiempo de espera agotado'
    });
  }
  next(err);
};

module.exports = {
  errorHandler,
  notFound,
  corsErrorHandler,
  limitErrorHandler,
  timeoutErrorHandler
};
