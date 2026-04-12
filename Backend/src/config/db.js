const mysql = require('mysql2');
require('dotenv').config();

const dbHost = process.env.DB_HOST || process.env.MYSQLHOST || '127.0.0.1';
const dbUser = process.env.DB_USER || process.env.MYSQLUSER || 'root';
const dbPassword = process.env.DB_PASSWORD || process.env.MYSQLPASSWORD;
const dbName = process.env.DB_NAME || process.env.MYSQLDATABASE;
const dbPort = process.env.DB_PORT || process.env.MYSQLPORT || 3306;

const config = {
    host: dbHost,
    user: dbUser,
    database: dbName,
    port: dbPort,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4_unicode_ci',
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000
};

// Solo agregar password si existe
if (dbPassword) {
    config.password = dbPassword;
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
