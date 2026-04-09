# 🎬 BONESFILMS - Sistema de Gestión de Cine Digital

Sistema web para la gestión de una sala de cine: publicación de cartelera, programación de funciones, venta de tiquetes con código QR, validación de acceso y panel administrativo.

## 📋 Descripción del Sistema

BONESFILMS es una aplicación web full-stack que digitaliza los procesos de una empresa de cine:

- **Cartelera digital** con publicación automática de películas
- **Programación de funciones** con validación de traslapes de horario
- **Sistema de asientos** con visualización gráfica tipo grid (150 sillas: 15 filas × 10 columnas)
- **Venta de tiquetes** con selección de asientos y generación de código QR único
- **Validación de tiquetes** con estados: Válido, Usado, Inválido
- **Panel administrativo** con total de ventas y ocupación de sala

## 🏗️ Arquitectura

```
BONESFILMS/
├── Backend/                    # API REST (Node.js + Express)
│   ├── src/
│   │   ├── app.js              # Servidor principal
│   │   ├── config/db.js        # Conexión MySQL
│   │   ├── controllers/        # Lógica de negocio
│   │   │   ├── movieController.js
│   │   │   ├── showtimeController.js
│   │   │   ├── seatController.js
│   │   │   ├── ticketController.js
│   │   │   └── adminController.js
│   │   └── routes/             # Endpoints del API
│   ├── database_schema.sql     # Script de base de datos
│   ├── .env                    # Variables de entorno
│   └── package.json
│
├── Frontend/                   # Interfaz web (React + Vite)
│   ├── src/
│   │   ├── App.jsx             # Componente principal
│   │   ├── App.css             # Estilos globales
│   │   ├── main.jsx            # Punto de entrada
│   │   └── components/         # Componentes React
│   │       ├── Navbar.jsx
│   │       ├── Cartelera.jsx
│   │       ├── MovieCard.jsx
│   │       ├── MovieModal.jsx
│   │       ├── AdminPeliculas.jsx
│   │       ├── AdminFunciones.jsx
│   │       ├── ComprarTiquetes.jsx
│   │       ├── ValidarTiquete.jsx
│   │       └── AdminDashboard.jsx
│   └── package.json
└── README.md
```

## 🛠️ Tecnologías Utilizadas

| Capa | Tecnología |
|------|-----------|
| **Frontend** | React 18, Vite, Axios, CSS3 |
| **Backend** | Node.js, Express 5 |
| **Base de datos** | MySQL |
| **QR** | qrcode (generación), UUID (códigos únicos) |
| **Otros** | CORS, dotenv |

## 📊 Modelo de Base de Datos

```
usuarios (id, nombre, email, telefono, documento)
    │
peliculas (id, titulo, genero, duracion, clasificacion, descripcion, imagen_url, estado)
    │
funciones (id, peliculas_id FK, fecha, hora, hora_fin, precio, asientos_disponibles, estado)
    │
asientos (id, funciones_id FK, fila, numero, numero_asiento, estado)
    │
tickets (id, usuarios_id FK, asientos_id FK, codigo, qr_code, valor_total, estado, fecha_compra, fecha_uso)
```

## 🔌 Endpoints del API

### Películas (`/api/peliculas`)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/` | Listar películas activas |
| GET | `/:id` | Obtener película por ID |
| POST | `/` | Crear película |
| PUT | `/:id` | Actualizar película |
| DELETE | `/:id` | Eliminar película (soft delete) |

### Funciones (`/api/funciones`)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/` | Listar funciones (filtro: ?peliculas_id=) |
| GET | `/:id` | Obtener función por ID |
| POST | `/` | Crear función + inicializar 150 asientos |
| PUT | `/:id` | Actualizar función |
| DELETE | `/:id` | Cancelar función |

### Asientos (`/api/asientos`)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/:funciones_id/grid` | Grid visual de asientos |
| GET | `/:funciones_id/:numero_asiento` | Estado de un asiento |
| POST | `/reservar` | Reservar asientos |
| POST | `/liberar` | Liberar asientos |

### Tickets (`/api/tickets`)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/` | Listar tickets |
| GET | `/:codigo` | Obtener ticket por código |
| POST | `/` | Comprar tickets (genera QR) |
| POST | `/validar` | Validar ticket en entrada |
| DELETE | `/:id` | Cancelar ticket |

### Admin (`/api/admin`)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/dashboard` | Resumen general |
| GET | `/ocupacion` | Ocupación de sala por función |
| GET | `/ventas/por-funcion` | Reporte ventas por función |
| GET | `/ventas/por-pelicula` | Reporte ventas por película |
| GET | `/tickets/estadisticas` | Estadísticas de tickets |
| GET | `/cartelera` | Cartelera activa |

## 🚀 Instalación y Ejecución

### Requisitos previos
- Node.js v18+
- MySQL 8+

### 1. Crear la base de datos
```bash
mysql -u root -p < Backend/database_schema.sql
```

### 2. Configurar variables de entorno
Editar `Backend/.env`:
```
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=bonesfilms
DB_PORT=3306
PORT=3300
```

### 3. Instalar y ejecutar Backend
```bash
cd Backend
npm install
npm start
```
El servidor estará en `http://localhost:3300`

### 4. Instalar y ejecutar Frontend
```bash
cd Frontend
npm install
npm run dev
```
La aplicación estará en `http://localhost:5173`

## 👥 Equipo

Desarrollado como proyecto de 4to trimestre — Análisis y Desarrollo de Software (SENA ADSO)
