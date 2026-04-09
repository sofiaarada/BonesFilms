const db = require('../config/db');

// Obtener todas las películas activas
const getMovies = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM peliculas 
            WHERE estado = "activa"
            ORDER BY titulo ASC
        `);
        res.json({
            total: rows.length,
            peliculas: rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener una película por ID
const getMovieById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query('SELECT * FROM peliculas WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Película no encontrada' });
        }
        
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear una película
const createMovie = async (req, res) => {
    const { titulo, genero, duracion, clasificacion, descripcion, imagen_url } = req.body;
    
    // Validaciones
    if (!titulo || !genero || !duracion || !clasificacion) {
        return res.status(400).json({ 
            error: 'Faltan campos requeridos: título, género, duración, clasificación' 
        });
    }
    
    try {
        const [result] = await db.query(
            `INSERT INTO peliculas 
            (titulo, genero, duracion, clasificacion, descripcion, imagen_url, estado) 
            VALUES (?, ?, ?, ?, ?, ?, 'activa')`,
            [titulo, genero, duracion, clasificacion, descripcion || null, imagen_url || null]
        );
        
        res.status(201).json({ 
            mensaje: '✅ Película creada exitosamente',
            id: result.insertId,
            pelicula: { id: result.insertId, titulo, genero, duracion }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Actualizar una película
const updateMovie = async (req, res) => {
    const { id } = req.params;
    const { titulo, genero, duracion, clasificacion, descripcion, imagen_url, estado } = req.body;
    
    try {
        const [result] = await db.query(
            `UPDATE peliculas 
            SET titulo=?, genero=?, duracion=?, clasificacion=?, descripcion=?, imagen_url=?, estado=?
            WHERE id=?`,
            [titulo, genero, duracion, clasificacion, descripcion, imagen_url, estado || 'activa', id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Película no encontrada' });
        }
        
        res.json({ mensaje: '✅ Película actualizada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Eliminar una película (cambiar estado)
const deleteMovie = async (req, res) => {
    const { id } = req.params;
    
    try {
        const [result] = await db.query(
            'UPDATE peliculas SET estado = "inactiva" WHERE id = ?',
            [id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Película no encontrada' });
        }
        
        res.json({ mensaje: '✅ Película eliminada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getMovies, getMovieById, createMovie, updateMovie, deleteMovie };