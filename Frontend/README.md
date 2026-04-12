# Frontend BONESFILMS - React + Vite

Frontend moderno con React + Vite para la plataforma de cine en línea.

## 🚀 Instalación

```bash
cd Frontend
npm install
```

## 📋 Ejecutar en desarrollo

```bash
npm run dev
```

Se abrirá automáticamente en `http://localhost:5173`

## 🎬 Características

- ✅ Catálogo de películas (desde API)
- ✅ Modal detalle de película
- ✅ Carga de datos en tiempo real
- ✅ Interfaz cinéfila moderna
- ✅ Responsive design
- ✅ Animaciones suaves
- ✅ Manejo de errores

## 📦 Compilar para producción

```bash
npm run build
```

Los archivos compilados estarán en la carpeta `dist/`

## 🔧 Requisitos

- Node.js 16+
- npm o yarn
- Backend en `http://localhost:3300`

## Variables de entorno

Crear `Frontend/.env` o configurar en tu hosting:

```bash
VITE_API_URL=https://tu-backend.com/api
```

## 📱 Tecnologías

- React 18
- Vite 5
- Axios
- CSS3 con variables CSS

## 🎨 Estructura

```
Frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── MovieCard.jsx
│   │   └── MovieModal.jsx
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── package.json
└── vite.config.js
```

## 🔗 API

El frontend se conecta a:
- `http://localhost:3300/api/peliculas` - Obtener películas

Asegúrate que el backend está corriendo antes de usar el frontend.
