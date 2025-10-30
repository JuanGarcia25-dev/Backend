# Arroyo Seco API Documentation

## Información General

**Base URL:** `http://localhost:3000/api`  
**Versión:** 1.0.0  
**Formato:** JSON  

## Autenticación

La API utiliza JWT (JSON Web Tokens) para autenticación. Incluye el token en el header:

```
Authorization: Bearer <token>
```

## Respuestas de la API

### Formato de Respuesta Exitosa
```json
{
  "success": true,
  "message": "Operación exitosa",
  "data": { ... }
}
```

### Formato de Respuesta de Error
```json
{
  "success": false,
  "message": "Descripción del error",
  "errors": [ ... ]
}
```

## Endpoints

### 🔐 Autenticación (`/api/auth`)

#### POST /register
Registrar nuevo usuario

**Body:**
```json
{
  "nombre": "string (required)",
  "correo": "string (required, email)",
  "contraseña": "string (required, min 6 chars)",
  "telefono": "string (required, 10 digits)",
  "tipo_usuario": "string (optional: pasajero|conductor|administrador)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "usuario": { ... },
    "token": "jwt_token"
  }
}
```

#### POST /login
Iniciar sesión

**Body:**
```json
{
  "correo": "string (required)",
  "contraseña": "string (required)"
}
```

#### GET /profile
Obtener perfil del usuario autenticado

**Headers:** `Authorization: Bearer <token>`

#### PUT /profile
Actualizar perfil del usuario

**Body:**
```json
{
  "nombre": "string (optional)",
  "telefono": "string (optional)"
}
```

### 👥 Usuarios (`/api/usuarios`)

#### GET /
Listar usuarios (solo administradores)

**Query Parameters:**
- `page` (number): Página (default: 1)
- `limit` (number): Elementos por página (default: 10)
- `estado` (string): Filtrar por estado
- `tipo_usuario` (string): Filtrar por tipo

#### GET /stats
Estadísticas de usuarios

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "activos": 140,
    "inactivos": 10,
    "por_tipo": {
      "pasajeros": 120,
      "conductores": 25,
      "administradores": 5
    },
    "recientes_30_dias": 15
  }
}
```

### 🚗 Conductores (`/api/conductores`)

#### GET /
Listar conductores

**Query Parameters:**
- `page`, `limit`: Paginación
- `status`: Filtrar por estado

#### POST /
Crear conductor (solo administradores)

**Body:**
```json
{
  "id_usuario": "ObjectId (required)",
  "ine": "string (required)",
  "licencia_conducir": "string (required)",
  "tarjeta_circulacion": "string (required)"
}
```

#### PUT /:id/calificacion
Actualizar calificación del conductor

**Body:**
```json
{
  "calificacion": "number (1-5)"
}
```

### 🚙 Vehículos (`/api/vehiculos`)

#### GET /disponibles
Buscar vehículos disponibles

**Query Parameters:**
- `pasajeros` (number): Número mínimo de pasajeros
- `peso` (number): Peso máximo requerido

#### POST /
Crear vehículo (solo administradores)

**Body:**
```json
{
  "id_conductor": "ObjectId (required)",
  "marca": "string (required)",
  "modelo": "string (required)",
  "año": "number (required, 1990-2025)",
  "color": "string (required)",
  "puertas": "number (required, 2-5)",
  "pasajeros": "number (required, 1-15)",
  "peso_maximo": "number (required, 100-5000)",
  "placa": "string (required)"
}
```

### 🛣️ Viajes (`/api/viajes`)

#### GET /disponibles
Buscar viajes disponibles

**Query Parameters:**
- `origen` (string): Origen del viaje
- `destino` (string): Destino del viaje
- `tipo_viaje` (string): normal|turístico
- `fecha_inicio` (string): Fecha inicio (ISO)
- `fecha_fin` (string): Fecha fin (ISO)

#### POST /
Crear viaje

**Body:**
```json
{
  "origen": "string (required)",
  "destino": "string (required)",
  "tipo_viaje": "string (required: normal|turístico)",
  "precio_sugerido": "number (optional)",
  "precio_ofrecido_pasajero": "number (optional)",
  "cupo_maximo": "number (required, 1-15)",
  "horario_salida": "string (required, ISO date)",
  "hora_llegada_estimada": "string (required, ISO date)",
  "id_lugar": "ObjectId (optional, para viajes turísticos)",
  "coordenadas_origen": {
    "latitud": "number",
    "longitud": "number"
  },
  "coordenadas_destino": {
    "latitud": "number",
    "longitud": "number"
  },
  "distancia_km": "number (optional)",
  "duracion_estimada_minutos": "number (optional)",
  "notas_pasajero": "string (optional)"
}
```

#### POST /:id/aceptar
Aceptar viaje (solo conductores)

**Body:**
```json
{
  "id_conductor": "ObjectId (required)",
  "id_vehiculo": "ObjectId (required)",
  "precio_ofrecido": "number (optional)",
  "tiempo_estimado_llegada": "number (optional, minutes)",
  "mensaje_conductor": "string (optional)"
}
```

### 🏞️ Lugares Turísticos (`/api/lugares-turisticos`)

#### GET /search
Buscar lugares turísticos

**Query Parameters:**
- `query` (string): Término de búsqueda
- `ubicacion` (string): Filtrar por ubicación
- `precio_min` (number): Precio mínimo
- `precio_max` (number): Precio máximo

#### GET /populares
Obtener lugares populares

**Query Parameters:**
- `limit` (number): Número de lugares (default: 5)

#### POST /
Crear lugar turístico (solo administradores)

**Body:**
```json
{
  "nombre": "string (required)",
  "descripcion": "string (required)",
  "ubicacion": "string (required)",
  "precio_base": "number (required)",
  "coordenadas": {
    "latitud": "number (optional)",
    "longitud": "number (optional)"
  },
  "imagenes": [
    {
      "url": "string",
      "descripcion": "string"
    }
  ],
  "actividades": ["string"],
  "horarios": {
    "apertura": "string",
    "cierre": "string",
    "dias_semana": ["string"]
  }
}
```

### 💳 Pagos (`/api/pagos`)

#### POST /
Crear pago

**Body:**
```json
{
  "id_viaje": "ObjectId (required)",
  "monto": "number (required)",
  "metodo_pago": "string (required: efectivo|tarjeta|transferencia)",
  "datos_tarjeta": {
    "ultimos_digitos": "string",
    "tipo_tarjeta": "string",
    "banco": "string"
  },
  "evidencia_pago": {
    "url_imagen": "string",
    "descripcion": "string"
  },
  "notas_pago": "string (optional)"
}
```

#### POST /:id/procesar-tarjeta
Procesar pago con tarjeta

**Body:**
```json
{
  "numero_tarjeta": "string (required)",
  "cvv": "string (required)",
  "fecha_vencimiento": "string (required)",
  "nombre_titular": "string (required)"
}
```

## Códigos de Estado HTTP

- `200` - OK
- `201` - Creado
- `400` - Solicitud incorrecta
- `401` - No autorizado
- `403` - Prohibido
- `404` - No encontrado
- `500` - Error interno del servidor

## Ejemplos de Flujo Completo

### 1. Registro y Creación de Viaje Turístico

```bash
# 1. Registrar usuario
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "María López",
    "correo": "maria@example.com",
    "contraseña": "password123",
    "telefono": "4421239876",
    "tipo_usuario": "pasajero"
  }'

# 2. Crear viaje turístico
curl -X POST http://localhost:3000/api/viajes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "origen": "Centro de Arroyo Seco",
    "destino": "Cascada El Salto",
    "tipo_viaje": "turístico",
    "precio_sugerido": 250,
    "cupo_maximo": 5,
    "horario_salida": "2025-11-01T08:00:00Z",
    "hora_llegada_estimada": "2025-11-01T09:15:00Z",
    "id_lugar": "67168f91e12345abcd000007"
  }'
```

### 2. Conductor Acepta Viaje

```bash
# 1. Conductor acepta viaje
curl -X POST http://localhost:3000/api/viajes/67168f91e12345abcd000005/aceptar \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <conductor_token>" \
  -d '{
    "id_conductor": "67168f91e12345abcd000002",
    "id_vehiculo": "67168f91e12345abcd000004",
    "precio_ofrecido": 250,
    "tiempo_estimado_llegada": 15,
    "mensaje_conductor": "Listo para el viaje"
  }'
```

### 3. Procesar Pago

```bash
# 1. Crear pago
curl -X POST http://localhost:3000/api/pagos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "id_viaje": "67168f91e12345abcd000005",
    "monto": 250,
    "metodo_pago": "tarjeta"
  }'

# 2. Procesar pago con tarjeta
curl -X POST http://localhost:3000/api/pagos/67168f91e12345abcd000006/procesar-tarjeta \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "numero_tarjeta": "4111111111111111",
    "cvv": "123",
    "fecha_vencimiento": "12/25",
    "nombre_titular": "María López"
  }'
```

## Filtros y Búsquedas

### Paginación
Todas las listas soportan paginación:
```
GET /api/usuarios?page=1&limit=10
```

### Búsqueda de Texto
```
GET /api/lugares-turisticos/search?query=cascada&ubicacion=arroyo seco
```

### Filtros por Fecha
```
GET /api/viajes?fecha_inicio=2025-11-01&fecha_fin=2025-11-30
```

## Manejo de Errores

### Errores de Validación
```json
{
  "success": false,
  "message": "Errores de validación",
  "errors": [
    {
      "field": "correo",
      "message": "Formato de correo inválido"
    }
  ]
}
```

### Errores de Autenticación
```json
{
  "success": false,
  "message": "Token de acceso requerido"
}
```

### Errores de Autorización
```json
{
  "success": false,
  "message": "No tienes permisos para acceder a este recurso"
}
```

---

**Nota:** Esta documentación está actualizada para la versión 1.0.0 de la API Arroyo Seco.
