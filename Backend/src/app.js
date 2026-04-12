require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://localhost:3000',
  'http://localhost:3300',
  process.env.FRONTEND_URL,
  ...(process.env.CORS_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
].filter(Boolean);

// CORS Configuration
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`Origen no permitido por CORS: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const movieRoutes = require('./routes/movieRoutes');
const showtimeRoutes = require('./routes/showtimeRoutes');
const seatRoutes = require('./routes/seatRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { authenticateToken, isAdmin } = require('./middleware/authMiddleware');

// Ruta raíz
app.get('/', (req, res) => {
    res.json({ 
        mensaje: '✅ Backend BONESFILMS está activo',
        version: '2.0',
        endpoints: {
            películas: '/api/peliculas',
            funciones: '/api/funciones',
            asientos: '/api/asientos',
            tickets: '/api/tickets',
            admin: '/api/admin'
        }
    });
});

// Ruta de prueba para verificar que Node lee la DB
app.get('/prueba-db', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT 1');
        res.json({
            mensaje: "✅ ¡Node.js y MySQL están conectados!",
            status: 'connected'
        });
    } catch (error) {
        res.status(500).json({ 
            error: '❌ Error de conexión a BD',
            message: error.message 
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Servidor activo' });
});

// Registrar rutas
app.use('/api/auth', authRoutes);
app.use('/api/peliculas', movieRoutes);
app.use('/api/funciones', showtimeRoutes);
app.use('/api/asientos', seatRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/admin', authenticateToken, isAdmin, adminRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

const PORT = process.env.PORT || 3300;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📋 Prueba en: http://localhost:${PORT}/`);
    console.log(`📋 BD en: http://localhost:${PORT}/prueba-db`);
    console.log(`🎬 API disponible\n`);
});
