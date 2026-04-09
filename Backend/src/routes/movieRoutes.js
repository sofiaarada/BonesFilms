const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');

// GET - Listar todas las películas
router.get('/', movieController.getMovies);

// GET - Obtener película por ID
router.get('/:id', movieController.getMovieById);

// POST - Crear película
router.post('/', movieController.createMovie);

// PUT - Actualizar película
router.put('/:id', movieController.updateMovie);

// DELETE - Eliminar película
router.delete('/:id', movieController.deleteMovie);

module.exports = router;