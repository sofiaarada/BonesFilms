const db = require('../config/db');

// Obtener todas las funciones
const getShowtimes = async (req, res) => {
    try {
        const { peliculas_id } = req.query;
        
        let query = `
            SELECT s.*, p.titulo as pelicula_titulo, p.duracion
            FROM funciones s
            JOIN peliculas p ON s.peliculas_id = p.id
            WHERE s.estado = "activa"
        `;
        const params = [];
        
        if (peliculas_id) {
            query += ` AND s.peliculas_id = ?`;
            params.push(peliculas_id);
        }
        
        query += ` ORDER BY s.fecha ASC, s.hora ASC`;
        
        const [rows] = await db.query(query, params);
        res.json({
            total: rows.length,
            funciones: rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener función por ID
const getShowtimeById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT s.*, p.titulo as pelicula_titulo, p.duracion
            FROM funciones s
            JOIN peliculas p ON s.peliculas_id = p.id
            WHERE s.id = ?
        `, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Función no encontrada' });
        }
        
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear una función con validación real de traslapes y auto-inicialización de asientos
const createShowtime = async (req, res) => {
    const { peliculas_id, fecha, hora, precio } = req.body;
    
    if (!peliculas_id || !fecha || !hora || !precio) {
        return res.status(400).json({ 
            error: 'Faltan campos: peliculas_id, fecha, hora, precio' 
        });
    }
    
    try {
        // Obtener duración de la película
        const [movie] = await db.query('SELECT duracion FROM peliculas WHERE id = ? AND estado = "activa"', [peliculas_id]);
        if (movie.length === 0) {
            return res.status(404).json({ error: 'Película no encontrada o inactiva' });
        }
        
        const duracion = movie[0].duracion;
        
        // Calcular hora_fin de la nueva función
        const [h, m] = hora.split(':').map(Number);
        const inicioMinutos = h * 60 + m;
        const finMinutos = inicioMinutos + duracion;
        const hora_fin = `${String(Math.floor(finMinutos / 60)).padStart(2, '0')}:${String(finMinutos % 60).padStart(2, '0')}:00`;

        // Validar traslapes reales (fecha + rango horario)
        const [traslapes] = await db.query(`
            SELECT f.id, f.hora, f.hora_fin, p.titulo
            FROM funciones f
            JOIN peliculas p ON f.peliculas_id = p.id
            WHERE f.fecha = ? AND f.estado = "activa"
            AND (
                (? < f.hora_fin AND ? > f.hora)
            )
        `, [fecha, hora, hora_fin]);
        
        if (traslapes.length > 0) {
            return res.status(400).json({ 
                error: `Traslape de horario con la función de "${traslapes[0].titulo}" (${traslapes[0].hora} - ${traslapes[0].hora_fin})`,
                conflicto: traslapes[0]
            });
        }
        
        // Crear la función
        const [result] = await db.query(`
            INSERT INTO funciones 
            (peliculas_id, fecha, hora, hora_fin, precio, asientos_disponibles, estado)
            VALUES (?, ?, ?, ?, ?, 150, 'activa')
        `, [peliculas_id, fecha, hora, hora_fin, precio]);
        
        const funcionId = result.insertId;

        // Auto-inicializar 150 asientos (15 filas x 10 columnas)
        const asientos = [];
        for (let i = 1; i <= 15; i++) {
            const fila = String.fromCharCode(64 + i);
            let tipo = 'normal';
            if (i >= 9 && i <= 12) tipo = 'preferencial'; // I, J, K, L
            else if (i >= 13) tipo = 'vip'; // M, N, O
            
            for (let j = 1; j <= 10; j++) {
                asientos.push([funcionId, fila, j, `${fila}${j}`, tipo, 'disponible']);
            }
        }
        
        await db.query(
            'INSERT INTO asientos (funciones_id, fila, numero, numero_asiento, tipo, estado) VALUES ?',
            [asientos]
        );
        
        res.status(201).json({
            mensaje: 'Función creada con 150 asientos inicializados',
            id: funcionId,
            hora_fin
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Actualizar función
const updateShowtime = async (req, res) => {
    const { id } = req.params;
    const { fecha, hora, precio, estado } = req.body;
    
    try {
        const [result] = await db.query(`
            UPDATE funciones 
            SET fecha=?, hora=?, precio=?, estado=?
            WHERE id=?
        `, [fecha, hora, precio, estado || 'activa', id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Función no encontrada' });
        }
        
        res.json({ mensaje: 'Función actualizada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Cancelar función
const cancelShowtime = async (req, res) => {
    const { id } = req.params;
    
    try {
        const [result] = await db.query(
            'UPDATE funciones SET estado = "cancelada" WHERE id = ?',
            [id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Función no encontrada' });
        }
        
        res.json({ mensaje: 'Función cancelada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Generación automática de funciones para un día determinado
const autoGenerateShowtimes = async (req, res) => {
    const { fecha, peliculas_ids, precio_base } = req.body;
    
    if (!fecha || !peliculas_ids || !peliculas_ids.length || !precio_base) {
        return res.status(400).json({ 
            error: 'Faltan campos: fecha, peliculas_ids (array), precio_base' 
        });
    }

    try {
        // Obtener detalles de las películas seleccionadas
        const placeholders = peliculas_ids.map(() => '?').join(',');
        const [movies] = await db.query(`
            SELECT id, titulo, duracion FROM peliculas 
            WHERE id IN (${placeholders}) AND estado = "activa"
        `, peliculas_ids);

        if (movies.length === 0) {
            return res.status(404).json({ error: 'No se encontraron las películas seleccionadas' });
        }

        // Ordenar según el array de entrada para respetar el orden solicitado
        const orderedMovies = peliculas_ids.map(id => movies.find(m => m.id === id)).filter(m => m);

        let currentMinutes = 12 * 60; // Empezar a las 12:00 PM
        const bufferMinutes = 20; // 20 minutos entre funciones para limpieza
        const generated = [];

        for (const movie of orderedMovies) {
            const h = Math.floor(currentMinutes / 60);
            const m = currentMinutes % 60;
            const hora_inicio = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
            
            const finTotalMinutos = currentMinutes + movie.duracion;
            const hf = Math.floor(finTotalMinutos / 60);
            const mf = finTotalMinutos % 60;
            const hora_fin = `${String(hf).padStart(2, '0')}:${String(mf).padStart(2, '0')}:00`;

            // Insertar la función
            const [result] = await db.query(`
                INSERT INTO funciones 
                (peliculas_id, fecha, hora, hora_fin, precio, asientos_disponibles, estado)
                VALUES (?, ?, ?, ?, ?, 150, 'activa')
            `, [movie.id, fecha, hora_inicio, hora_fin, precio_base]);

            const funcionId = result.insertId;

            // Inicializar asientos categorizados
            const asientos = [];
            for (let i = 1; i <= 15; i++) {
                const fila = String.fromCharCode(64 + i);
                let tipo = 'normal';
                if (i >= 9 && i <= 12) tipo = 'preferencial';
                else if (i >= 13) tipo = 'vip';
                
                for (let j = 1; j <= 10; j++) {
                    asientos.push([funcionId, fila, j, `${fila}${j}`, tipo, 'disponible']);
                }
            }
            
            await db.query(`
                INSERT INTO asientos (funciones_id, fila, numero, numero_asiento, tipo, estado)
                VALUES ?
            `, [asientos]);

            generated.push({
                id: funcionId,
                pelicula: movie.titulo,
                inicio: hora_inicio,
                fin: hora_fin
            });

            // Siguiente función: fin de esta + buffer
            currentMinutes = finTotalMinutos + bufferMinutes;
        }

        res.status(201).json({
            mensaje: `${generated.length} funciones generadas automáticamente para el ${fecha}`,
            funciones: generated
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { 
    getShowtimes, 
    getShowtimeById, 
    createShowtime, 
    updateShowtime, 
    cancelShowtime,
    autoGenerateShowtimes
};
