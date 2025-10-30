# Arroyo Seco Backend API

Backend API para la aplicación de transporte y turismo de Arroyo Seco, Querétaro.

## 🚀 Características

- **Autenticación JWT** - Sistema seguro de autenticación
- **Base de datos MongoDB** - Almacenamiento NoSQL flexible
- **API RESTful** - Endpoints bien estructurados
- **Validación de datos** - Middleware de validación robusto
- **Manejo de errores** - Sistema centralizado de manejo de errores
- **Seguridad** - Helmet, CORS y validaciones de entrada
- **Documentación** - API completamente documentada

## 📋 Requisitos

- Node.js 16+ 
- MongoDB 4.4+
- npm o yarn

## 🛠️ Instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd arroyo-seco-backend
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
# Crear archivo .env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/arroyo_seco
JWT_SECRET=tu_jwt_secret_aqui
NODE_ENV=development
```

4. **Iniciar el servidor**
```bash
# Desarrollo
npm run dev

# Producción
npm start
```

## 🗄️ Base de Datos

### Colecciones principales:

- **usuarios** - Pasajeros, conductores y administradores
- **conductores** - Información de conductores verificados
- **vehiculos** - Vehículos registrados por conductores
- **viajes** - Viajes normales y turísticos
- **pasajeros_viajes** - Relación pasajeros-viajes turísticos
- **aceptaciones_viaje** - Conductores que aceptan viajes
- **ofertas_viaje** - Ofertas de precios alternativos
- **pagos** - Registro de transacciones
- **lugares_turisticos** - Destinos turísticos de Arroyo Seco

## 🔗 Endpoints de la API

### Autenticación (`/api/auth`)
- `POST /register` - Registro de usuario
- `POST /login` - Inicio de sesión
- `GET /profile` - Obtener perfil del usuario
- `PUT /profile` - Actualizar perfil
- `PUT /change-password` - Cambiar contraseña
- `POST /logout` - Cerrar sesión

### Usuarios (`/api/usuarios`)
- `GET /` - Listar usuarios (admin)
- `GET /stats` - Estadísticas de usuarios
- `GET /:id` - Obtener usuario por ID
- `PUT /:id` - Actualizar usuario
- `DELETE /:id` - Eliminar usuario

### Conductores (`/api/conductores`)
- `GET /` - Listar conductores
- `GET /stats` - Estadísticas de conductores
- `GET /:id` - Obtener conductor por ID
- `GET /usuario/:id` - Obtener conductor por usuario
- `POST /` - Crear conductor (admin)
- `PUT /:id` - Actualizar conductor
- `PUT /:id/calificacion` - Actualizar calificación
- `DELETE /:id` - Eliminar conductor

### Vehículos (`/api/vehiculos`)
- `GET /` - Listar vehículos
- `GET /disponibles` - Buscar vehículos disponibles
- `GET /stats` - Estadísticas de vehículos
- `GET /conductor/:id` - Vehículos por conductor
- `GET /:id` - Obtener vehículo por ID
- `POST /` - Crear vehículo (admin)
- `PUT /:id` - Actualizar vehículo
- `DELETE /:id` - Eliminar vehículo

### Viajes (`/api/viajes`)
- `GET /` - Listar viajes
- `GET /disponibles` - Buscar viajes disponibles
- `GET /stats` - Estadísticas de viajes
- `GET /pasajero/:id` - Viajes por pasajero
- `GET /conductor/:id` - Viajes por conductor
- `GET /:id` - Obtener viaje por ID
- `POST /` - Crear viaje
- `POST /:id/aceptar` - Aceptar viaje (conductor)
- `PUT /:id` - Actualizar viaje
- `DELETE /:id` - Cancelar viaje

### Lugares Turísticos (`/api/lugares-turisticos`)
- `GET /` - Listar lugares turísticos
- `GET /search` - Buscar lugares turísticos
- `GET /populares` - Lugares populares
- `GET /stats` - Estadísticas de lugares
- `GET /:id` - Obtener lugar por ID
- `POST /` - Crear lugar (admin)
- `PUT /:id` - Actualizar lugar
- `DELETE /:id` - Eliminar lugar

### Pagos (`/api/pagos`)
- `GET /` - Listar pagos
- `GET /stats` - Estadísticas de pagos
- `GET /usuario/:id` - Pagos por usuario
- `GET /conductor/:id` - Pagos por conductor
- `GET /viaje/:id` - Pagos por viaje
- `GET /:id` - Obtener pago por ID
- `POST /` - Crear pago
- `PUT /:id/estado` - Actualizar estado de pago
- `POST /:id/procesar-tarjeta` - Procesar pago con tarjeta

## 🔐 Autenticación

La API utiliza JWT (JSON Web Tokens) para la autenticación. Incluye el token en el header:

```
Authorization: Bearer <token>
```

## 📊 Ejemplos de Uso

### Registro de Usuario
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "correo": "juan@example.com",
    "contraseña": "password123",
    "telefono": "4421234567",
    "tipo_usuario": "pasajero"
  }'
```

### Crear Viaje Turístico
```bash
curl -X POST http://localhost:3000/api/viajes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "origen": "Centro de Arroyo Seco",
    "destino": "Cascadas Arroyo Seco",
    "tipo_viaje": "turístico",
    "precio_sugerido": 200,
    "cupo_maximo": 5,
    "horario_salida": "2025-11-01T08:00:00Z",
    "hora_llegada_estimada": "2025-11-01T09:30:00Z",
    "id_lugar": "67168f91e12345abcd000007"
  }'
```

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Tests con coverage
npm run test:coverage
```

## 📈 Monitoreo

La API incluye:
- Logging con Morgan
- Manejo de errores centralizado
- Validación de entrada
- Rate limiting (opcional)

## 🚀 Despliegue

### Variables de entorno para producción:
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://localhost:27017/arroyo_seco_prod
JWT_SECRET=tu_jwt_secret_super_seguro
FRONTEND_URL=https://tu-frontend.com
```

### Docker (opcional):
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 📞 Soporte

Para soporte, contacta a:
- Email: soporte@arroyoseco.com
- Teléfono: +52 442 123 4567

---

**Arroyo Seco Backend API** - Conectando la comunidad de Arroyo Seco 🚗🏞️
