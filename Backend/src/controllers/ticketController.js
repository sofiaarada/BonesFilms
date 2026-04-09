const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');

// Obtener tickets
const getTickets = async (req, res) => {
    try {
        const { usuarios_id } = req.query;
        let query = `
            SELECT t.*, p.titulo as pelicula_titulo, f.fecha, f.hora, a.numero_asiento
            FROM tickets t
            JOIN asientos a ON t.asientos_id = a.id
            JOIN funciones f ON a.funciones_id = f.id
            JOIN peliculas p ON f.peliculas_id = p.id
            WHERE 1=1
        `;
        const params = [];
        if (usuarios_id) {
            query += ' AND t.usuarios_id = ?';
            params.push(usuarios_id);
        }
        query += ' ORDER BY t.fecha_compra DESC';
        const [rows] = await db.query(query, params);
        res.json({ total: rows.length, tickets: rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener ticket por código
const getTicketByCode = async (req, res) => {
    try {
        const { codigo } = req.params;
        const [rows] = await db.query(`
            SELECT t.*, p.titulo as pelicula_titulo, f.fecha, f.hora, a.numero_asiento
            FROM tickets t
            JOIN asientos a ON t.asientos_id = a.id
            JOIN funciones f ON a.funciones_id = f.id
            JOIN peliculas p ON f.peliculas_id = p.id
            WHERE t.codigo = ?
        `, [codigo]);
        if (rows.length === 0) return res.status(404).json({ error: 'Ticket no encontrado' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear ticket (comprar)
const createTicket = async (req, res) => {
    const { usuarios_id, funciones_id, asientos } = req.body;

    if (!funciones_id || !asientos || asientos.length === 0) {
        return res.status(400).json({
            error: 'Faltan datos: funciones_id, asientos (array de numero_asiento como "A1","B3"...)'
        });
    }

    const userId = usuarios_id || 1;

    try {
        const placeholders = asientos.map(() => '?').join(',');
        const [available] = await db.query(`
            SELECT id, fila, numero, numero_asiento, tipo FROM asientos 
            WHERE funciones_id = ? AND numero_asiento IN (${placeholders}) AND estado = 'disponible'
        `, [funciones_id, ...asientos]);

        if (available.length !== asientos.length) {
            const encontrados = available.map(a => a.numero_asiento);
            const noDisponibles = asientos.filter(a => !encontrados.includes(a));
            return res.status(400).json({
                error: 'Algunos asientos no están disponibles',
                no_disponibles: noDisponibles
            });
        }

        const [showtime] = await db.query(
            "SELECT precio FROM funciones WHERE id = ? AND estado = 'activa'",
            [funciones_id]
        );

        if (showtime.length === 0) {
            return res.status(404).json({ error: 'Función no encontrada o inactiva' });
        }

        const precio_base = parseFloat(showtime[0].precio);
        let total = 0;
        const ticketsCreados = [];

        for (const asiento of available) {
            let precio_final = precio_base;
            if (asiento.tipo === 'preferencial') precio_final = precio_base * 1.25;
            else if (asiento.tipo === 'vip') precio_final = precio_base * 1.5;

            total += precio_final;
            const codigo = uuidv4().slice(0, 8).toUpperCase();
            const qr = await QRCode.toDataURL(codigo);

            const [result] = await db.query(`
                INSERT INTO tickets (usuarios_id, asientos_id, codigo, qr_code, valor_total, estado)
                VALUES (?, ?, ?, ?, ?, 'vigente')
            `, [userId, asiento.id, codigo, qr, precio_final]);

            await db.query("UPDATE asientos SET estado = 'ocupado' WHERE id = ?", [asiento.id]);
            await db.query('UPDATE funciones SET asientos_disponibles = asientos_disponibles - 1 WHERE id = ?', [funciones_id]);

            ticketsCreados.push({
                id: result.insertId,
                codigo,
                qr_code: qr,
                asiento: asiento.numero_asiento,
                tipo: asiento.tipo,
                valor: precio_final
            });
        }

        res.status(201).json({
            mensaje: 'Tickets creados exitosamente',
            total_tickets: ticketsCreados.length,
            total_valor: total,
            tickets: ticketsCreados
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Validar ticket
const validateTicket = async (req, res) => {
    const { codigo } = req.body;
    if (!codigo) return res.status(400).json({ error: 'Código requerido' });

    try {
        const [tickets] = await db.query(`
            SELECT t.*, p.titulo, f.fecha, f.hora, a.numero_asiento
            FROM tickets t
            JOIN asientos a ON t.asientos_id = a.id
            JOIN funciones f ON a.funciones_id = f.id
            JOIN peliculas p ON f.peliculas_id = p.id
            WHERE t.codigo = ?
        `, [codigo]);

        if (tickets.length === 0) {
            return res.json({ estado: 'invalido', mensaje: 'Ticket no encontrado - Código inválido', valido: false });
        }

        const ticket = tickets[0];

        if (ticket.estado === 'usado') {
            return res.json({
                estado: 'usado',
                mensaje: 'Este ticket ya fue utilizado',
                valido: false,
                detalles: {
                    pelicula: ticket.titulo,
                    asiento: ticket.numero_asiento,
                    fecha: ticket.fecha,
                    hora: ticket.hora
                }
            });
        }

        if (ticket.estado === 'cancelado') {
            return res.json({ estado: 'invalido', mensaje: 'Este ticket fue cancelado', valido: false });
        }

        if (ticket.estado !== 'vigente') {
            return res.json({ estado: 'invalido', mensaje: `Ticket inválido (${ticket.estado})`, valido: false });
        }

        await db.query("UPDATE tickets SET estado = 'usado', fecha_uso = NOW() WHERE id = ?", [ticket.id]);

        res.json({
            estado: 'vigente',
            mensaje: '✅ Acceso permitido',
            valido: true,
            detalles: {
                pelicula: ticket.titulo,
                asiento: ticket.numero_asiento,
                fecha: ticket.fecha,
                hora: ticket.hora
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Cancelar ticket
const cancelTicket = async (req, res) => {
    const { id } = req.params;
    try {
        const [ticket] = await db.query(`
            SELECT t.asientos_id, a.funciones_id FROM tickets t
            JOIN asientos a ON t.asientos_id = a.id
            WHERE t.id = ? AND t.estado = 'vigente'
        `, [id]);

        if (ticket.length === 0) return res.status(404).json({ error: 'Ticket no encontrado o no cancelable' });

        await db.query("UPDATE tickets SET estado = 'cancelado' WHERE id = ?", [id]);
        await db.query("UPDATE asientos SET estado = 'disponible' WHERE id = ?", [ticket[0].asientos_id]);
        await db.query('UPDATE funciones SET asientos_disponibles = asientos_disponibles + 1 WHERE id = ?', [ticket[0].funciones_id]);

        res.json({ mensaje: 'Ticket cancelado y asiento liberado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getTickets, getTicketByCode, createTicket, validateTicket, cancelTicket };