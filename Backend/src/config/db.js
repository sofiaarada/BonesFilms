const mysql = require('mysql2');
require('dotenv').config();

const config = {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4_unicode_ci',
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000
};

// Solo agregar password si existe
if (process.env.DB_PASSWORD) {
    config.password = process.env.DB_PASSWORD;
}

const pool = mysql.createPool(config);

// Esto evita que el servidor se caiga si falla la conexión inicial
pool.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Error de conexión:', err.message);
    } else {
        console.log('✅ Conexión exitosa a MySQL');
        connection.release();
    }
});

module.exports = pool.promise();