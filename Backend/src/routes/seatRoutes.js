const express = require('express');
const router = express.Router();
const seatController = require('../controllers/seatController');

// GET - Grid de asientos de una función
router.get('/:funciones_id/grid', seatController.getSeatsGrid);

// GET - Estado de un asiento específico
router.get('/:funciones_id/:numero_asiento', seatController.getSeat);

// POST - Inicializar asientos para una función
router.post('/init', seatController.initializeSeats);

// POST - Reservar asientos
router.post('/reservar', seatController.reserveSeats);

// POST - Liberar asientos
router.post('/liberar', seatController.releaseSeats);

module.exports = router;
