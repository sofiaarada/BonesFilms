const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');

// GET - Listar tickets
router.get('/', ticketController.getTickets);

// GET - Obtener ticket por código
router.get('/:codigo', ticketController.getTicketByCode);

// POST - Comprar tickets
router.post('/', ticketController.createTicket);

// POST - Validar ticket (escaneo en entrada)
router.post('/validar', ticketController.validateTicket);

// DELETE - Cancelar ticket
router.delete('/:id', ticketController.cancelTicket);

module.exports = router;

