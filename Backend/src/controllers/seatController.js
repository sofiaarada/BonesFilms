const db = require('../config/db');

// Obtener el grid de asientos de una función
const getSeatsGrid = async (req, res) => {
    try {
        const { funciones_id } = req.params;
        
        // Verificar que función existe
        const [showtime] = await db.query('SELECT id FROM funciones WHERE id = ?', [funciones_id]);
        if (showtime.length === 0) {
            return res.status(404).json({ error: 'Función no encontrada' });
        }
        
        const [seats] = await db.query(`
            SELECT * FROM asientos 
            WHERE funciones_id = ? 
            ORDER BY fila ASC, numero ASC
        `, [funciones_id]);
        
        if (seats.length === 0) {
            return res.json({
                funciones_id,
                mensaje: 'No hay asientos inicializados',
                total_asientos: 0,
                disponibles: 0,
                ocupados: 0,
                grid: {}
            });
        }
        
        // Organizar en grid
        const grid = {};
        for (let i = 1; i <= 15; i++) {
            const fila = String.fromCharCode(64 + i);
            grid[fila] = [];
            for (let j = 1; j <= 10; j++) {
                const seat = seats.find(s => s.fila === fila && s.numero === j);
                grid[fila].push(seat || {
                    fila,
                    numero: j,
                    estado: 'disponible',
                    numero_asiento: `${fila}${j}`
                });
            }
        }
        
        res.json({
            funciones_id: parseInt(funciones_id),
            total_asientos: seats.length,
            disponibles: seats.filter(s => s.estado === 'disponible').length,
            ocupados: seats.filter(s => s.estado === 'ocupado').length,
            reservados: seats.filter(s => s.estado === 'reservado').length,
            grid
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener estado de un asiento específico
const getSeat = async (req, res) => {
    try {
        const { funciones_id, numero_asiento } = req.params;
        const match = numero_asiento.match(/^([A-O])(\d+)$/);
        
        if (!match) {
            return res.status(400).json({ error: 'Formato de asiento inválido. Use formato: A1, B5, etc.' });
        }
        
        const [fila, numero] = [match[1], match[2]];
        
        const [seats] = await db.query(`
            SELECT * FROM asientos 
            WHERE funciones_id = ? AND fila = ? AND numero = ?
        `, [funciones_id, fila, numero]);
        
        if (seats.length === 0) {
            return res.status(404).json({ error: 'Asiento no encontrado' });
        }
        
        res.json(seats[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Inicializar asientos para una función (150 asientos - 15 filas x 10 columnas)
const initializeSeats = async (req, res) => {
    const { funciones_id } = req.body;
    
    if (!funciones_id) {
        return res.status(400).json({ error: 'funciones_id es requerido' });
    }
    
    try {
        // Verificar función existe
        const [showtime] = await db.query('SELECT id FROM funciones WHERE id = ?', [funciones_id]);
        if (showtime.length === 0) {
            return res.status(404).json({ error: 'Función no encontrada' });
        }
        
        // Verificar que no existan asientos
        const [existing] = await db.query(
            'SELECT COUNT(*) as count FROM asientos WHERE funciones_id = ?',
            [funciones_id]
        );
        
        if (existing[0].count > 0) {
            return res.status(400).json({ error: 'Ya existen asientos para esta función' });
        }
        
        // Crear asientos (15 filas x 10 columnas)
        const asientos = [];
        for (let i = 1; i <= 15; i++) {
            const fila = String.fromCharCode(64 + i);
            for (let j = 1; j <= 10; j++) {
                asientos.push([funciones_id, fila, j, `${fila}${j}`, 'disponible']);
            }
        }
        
        await db.query(
            'INSERT INTO asientos (funciones_id, fila, numero, numero_asiento, estado) VALUES ?',
            [asientos]
        );
        
        res.status(201).json({
            mensaje: '150 asientos inicializados',
            funciones_id,
            total: 150
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Reservar asientos
const reserveSeats = async (req, res) => {
    const { funciones_id, asientos } = req.body;
    
    if (!funciones_id || !asientos || asientos.length === 0) {
        return res.status(400).json({ 
            error: 'Faltan campos: funciones_id, asientos (array de strings como "A1","B3")' 
        });
    }
    
    try {
        const placeholders = asientos.map(() => '?').join(',');
        const [conflictos] = await db.query(`
            SELECT numero_asiento FROM asientos 
            WHERE funciones_id = ? AND numero_asiento IN (${placeholders}) AND estado != "disponible"
        `, [funciones_id, ...asientos]);
        
        if (conflictos.length > 0) {
            return res.status(400).json({
                error: 'Algunos asientos no están disponibles',
                conflictos: conflictos.map(c => c.numero_asiento)
            });
        }
        
        for (const label of asientos) {
            const match = label.match(/^([A-O])(\d+)$/);
            if (!match) continue;
            await db.query(`
                UPDATE asientos SET estado = "reservado" 
                WHERE funciones_id = ? AND fila = ? AND numero = ?
            `, [funciones_id, match[1], match[2]]);
        }
        
        res.json({
            mensaje: 'Asientos reservados temporalmente',
            asientos_reservados: asientos.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Liberar asientos
const releaseSeats = async (req, res) => {
    const { funciones_id, asientos } = req.body;
    
    if (!funciones_id || !asientos) {
        return res.status(400).json({ error: 'funciones_id y asientos son requeridos' });
    }
    
    try {
        for (const label of asientos) {
            const match = label.match(/^([A-O])(\d+)$/);
            if (!match) continue;
            await db.query(`
                UPDATE asientos SET estado = "disponible" 
                WHERE funciones_id = ? AND fila = ? AND numero = ? AND estado = "reservado"
            `, [funciones_id, match[1], match[2]]);
        }
        
        res.json({ mensaje: 'Asientos liberados' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getSeatsGrid,
    getSeat,
    initializeSeats,
    reserveSeats,
    releaseSeats
};
