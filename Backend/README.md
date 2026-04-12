# BONESFILMS - Backend API

API REST para el sistema de gestión de cine BONESFILMS.

## Ejecución

```bash
npm install
npm start        # producción
npm run dev      # desarrollo (nodemon)
```

## Variables de entorno (.env)

```
PORT=3300
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=bonesfilms
DB_PORT=3306
FRONTEND_URL=https://tu-frontend.com
CORS_ORIGINS=https://tu-frontend.com,https://preview-tu-frontend.com
```

## Base de datos

```bash
mysql -u root -p < database_schema.sql
```

## Estructura

```
src/
├── app.js                 # Servidor Express
├── config/db.js           # Pool de conexión MySQL
├── controllers/           # Lógica de negocio
│   ├── movieController.js
│   ├── showtimeController.js
│   ├── seatController.js
│   ├── ticketController.js
│   └── adminController.js
└── routes/                # Definición de rutas
    ├── movieRoutes.js
    ├── showtimeRoutes.js
    ├── seatRoutes.js
    ├── ticketRoutes.js
    └── adminRoutes.js
```
