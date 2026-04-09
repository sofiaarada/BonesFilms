const db = require('../config/db');

// Dashboard / Panel principal
const getDashboard = async (req, res) => {
    try {
        // Total de películas
        const [movieCount] = await db.query('SELECT COUNT(*) as total FROM peliculas WHERE estado = "activa"');
        
        // Total de funciones
        const [showtimeCount] = await db.query('SELECT COUNT(*) as total FROM funciones WHERE estado = "activa"');
        
        // Total de tickets vendidos
        const [ticketCount] = await db.query('SELECT COUNT(*) as total FROM tickets WHERE estado IN ("vigente", "usado")');
        
        // Total de ventas (ingresos)
        const [totalVentas] = await db.query(`
            SELECT COALESCE(SUM(valor_total), 0) as total 
            FROM tickets 
            WHERE estado IN ("vigente", "usado")
        `);
        
        res.json({
            resumen: {
                peliculas_activas: movieCount[0].total,
                funciones_activas: showtimeCount[0].total,
                tickets_vendidos: ticketCount[0].total,
                ingresos_totales: totalVentas[0].total
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Ocupación de sala (por función)
const getOccupancy = async (req, res) => {
    try {
        const { funciones_id } = req.query;
        
        let query = `
            SELECT 
                f.id,
                f.fecha,
                f.hora,
                p.titulo as pelicula_titulo,
                COUNT(CASE WHEN a.estado = 'ocupado' THEN 1 END) as ocupados,
                COUNT(CASE WHEN a.estado = 'disponible' THEN 1 END) as disponibles,
                COUNT(CASE WHEN a.estado = 'reservado' THEN 1 END) as reservados,
                COUNT(a.id) as total_asientos,
                ROUND((COUNT(CASE WHEN a.estado = 'ocupado' THEN 1 END) / COUNT(a.id) * 100), 2) as porcentaje_ocupacion
            FROM funciones f
            JOIN peliculas p ON f.peliculas_id = p.id
            LEFT JOIN asientos a ON f.id = a.funciones_id
            WHERE f.estado = 'activa'
        `;
        
        if (funciones_id) {
            query += ` AND f.id = ${db.escape(funciones_id)}`;
        }
        
        query += ` GROUP BY f.id, f.fecha, f.hora, p.titulo
                   ORDER BY f.fecha DESC, f.hora ASC`;
        
        const [rows] = await db.query(query);
        
        res.json({
            total_funciones: rows.length,
            funciones: rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Reporte de ventas por función
const getSalesByShowtime = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                f.id as funciones_id,
                p.titulo as pelicula_titulo,
                f.fecha,
                f.hora,
                f.precio as precio_unitario,
                COUNT(t.id) as tickets_vendidos,
                COALESCE(SUM(t.valor_total), 0) as ingresos_totales,
                COALESCE(AVG(t.valor_total), 0) as ingreso_promedio
            FROM funciones f
            JOIN peliculas p ON f.peliculas_id = p.id
            LEFT JOIN asientos a ON f.id = a.funciones_id
            LEFT JOIN tickets t ON a.id = t.asientos_id AND t.estado IN ('vigente', 'usado')
            WHERE f.estado = 'activa'
            GROUP BY f.id, p.titulo, f.fecha, f.hora, f.precio
            ORDER BY f.fecha DESC, f.hora ASC
        `);
        
        res.json({
            total_funciones: rows.length,
            ventas_por_funcion: rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Reporte de ventas por película
const getSalesByMovie = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                p.id,
                p.titulo,
                p.genero,
                COUNT(DISTINCT f.id) as total_funciones,
                COUNT(t.id) as total_tickets_vendidos,
                COALESCE(SUM(t.valor_total), 0) as ingresos_totales,
                COALESCE(AVG(t.valor_total), 0) as ingreso_promedio
            FROM peliculas p
            LEFT JOIN funciones f ON p.id = f.peliculas_id AND f.estado = 'activa'
            LEFT JOIN asientos a ON f.id = a.funciones_id
            LEFT JOIN tickets t ON a.id = t.asientos_id AND t.estado IN ('vigente', 'usado')
            WHERE p.estado = 'activa'
            GROUP BY p.id, p.titulo, p.genero
            ORDER BY ingresos_totales DESC
        `);
        
        res.json({
            total_peliculas: rows.length,
            ventas_por_pelicula: rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Estadísticas de tickets
const getTicketStats = async (req, res) => {
    try {
        const [stats] = await db.query(`
            SELECT 
                COUNT(CASE WHEN estado = 'vigente' THEN 1 END) as vigentes,
                COUNT(CASE WHEN estado = 'usado' THEN 1 END) as usados,
                COUNT(CASE WHEN estado = 'cancelado' THEN 1 END) as cancelados,
                COUNT(*) as total_tickets,
                COALESCE(SUM(valor_total), 0) as ingreso_total,
                COALESCE(AVG(valor_total), 0) as valor_promedio
            FROM tickets
        `);
        
        res.json({
            estadisticas: stats[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Próximas funciones (cartelera)
const getCartelera = async (req, res) => {
    try {
        const hoy = new Date();
        const fecha_hoy = hoy.toISOString().slice(0, 10);
        
        const [rows] = await db.query(`
            SELECT 
                p.id,
                p.titulo,
                p.genero,
                p.clasificacion,
                p.duracion,
                p.descripcion,
                p.imagen_url,
                COUNT(f.id) as total_funciones,
                MIN(f.fecha) as proxima_funcion,
                GROUP_CONCAT(DISTINCT f.hora SEPARATOR ', ') as horarios
            FROM peliculas p
            LEFT JOIN funciones f ON p.id = f.peliculas_id AND f.fecha >= ? AND f.estado = 'activa'
            WHERE p.estado = 'activa'
            GROUP BY p.id, p.titulo, p.genero, p.clasificacion, p.duracion, p.descripcion, p.imagen_url
            HAVING total_funciones > 0
            ORDER BY p.titulo ASC
        `, [fecha_hoy]);
        
        res.json({
            fecha_generado: new Date(),
            total_peliculas: rows.length,
            cartelera: rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getDashboard,
    getOccupancy,
    getSalesByShowtime,
    getSalesByMovie,
    getTicketStats,
    getCartelera
};
