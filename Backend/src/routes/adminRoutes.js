const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// GET - Dashboard / Panel principal
router.get('/dashboard', adminController.getDashboard);

// GET - Ocupación de sala
router.get('/ocupacion', adminController.getOccupancy);

// GET - Ventas por función
router.get('/ventas/por-funcion', adminController.getSalesByShowtime);

// GET - Ventas por película
router.get('/ventas/por-pelicula', adminController.getSalesByMovie);

// GET - Estadísticas de tickets
router.get('/tickets/estadisticas', adminController.getTicketStats);

// GET - Cartelera (próximas películas)
router.get('/cartelera', adminController.getCartelera);

module.exports = router;
