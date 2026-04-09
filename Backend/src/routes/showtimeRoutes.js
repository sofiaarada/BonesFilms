const express = require('express');
const { 
    getShowtimes, 
    getShowtimeById, 
    createShowtime, 
    updateShowtime, 
    cancelShowtime,
    autoGenerateShowtimes
} = require('../controllers/showtimeController');
const { authenticateToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// GET - Listar funciones
router.get('/', getShowtimes);

// GET - Obtener función por ID
router.get('/:id', getShowtimeById);

// POST - Crear función individual
router.post('/', authenticateToken, isAdmin, createShowtime);

// POST - Auto-generar funciones para el día
router.post('/auto-generar', authenticateToken, isAdmin, autoGenerateShowtimes);

// PUT - Actualizar función
router.put('/:id', authenticateToken, isAdmin, updateShowtime);

// DELETE - Cancelar función
router.delete('/:id', authenticateToken, isAdmin, cancelShowtime);

module.exports = router;
