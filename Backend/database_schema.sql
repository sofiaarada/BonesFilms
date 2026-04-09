-- ============================================
-- BONESFILMS - Script de Base de Datos
-- ============================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS bonesfilms;
USE bonesfilms;

-- Limpiar tablas existentes para asegurar compatibilidad con la nueva arquitectura
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS tickets;6
DROP TABLE IF EXISTS tiquetes;
DROP TABLE IF EXISTS detalle_tiquete;
DROP TABLE IF EXISTS asientos;
DROP TABLE IF EXISTS funciones;
DROP TABLE IF EXISTS peliculas;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS auditoria;
SET FOREIGN_KEY_CHECKS = 1;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol VARCHAR(20) DEFAULT 'usuario' COMMENT 'admin, usuario',
    telefono VARCHAR(20),
    documento VARCHAR(20) UNIQUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(20) DEFAULT 'activo'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de películas
CREATE TABLE IF NOT EXISTS peliculas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    titulo VARCHAR(255) NOT NULL UNIQUE,
    genero VARCHAR(100) NOT NULL,
    duracion INT NOT NULL COMMENT 'Duración en minutos',
    clasificacion VARCHAR(20) NOT NULL,
    descripcion TEXT,
    imagen_url VARCHAR(500),
    estado VARCHAR(20) DEFAULT 'activa',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_estado (estado),
    INDEX idx_titulo (titulo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de funciones (showtimes)
CREATE TABLE IF NOT EXISTS funciones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    peliculas_id INT NOT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    hora_fin TIME,
    precio DECIMAL(10, 2) NOT NULL,
    asientos_disponibles INT DEFAULT 150,
    estado VARCHAR(20) DEFAULT 'activa',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (peliculas_id) REFERENCES peliculas(id),
    INDEX idx_fecha (fecha),
    INDEX idx_estado (estado),
    INDEX idx_pelicula_fecha (peliculas_id, fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de asientos
CREATE TABLE IF NOT EXISTS asientos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    funciones_id INT NOT NULL,
    fila VARCHAR(5) NOT NULL,
    numero INT NOT NULL,
    numero_asiento VARCHAR(10) NOT NULL,
    tipo VARCHAR(20) DEFAULT 'normal' COMMENT 'normal, preferencial, vip',
    estado VARCHAR(20) DEFAULT 'disponible' COMMENT 'disponible, reservado, ocupado',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (funciones_id) REFERENCES funciones(id) ON DELETE CASCADE,
    INDEX idx_funcion (funciones_id),
    INDEX idx_estado (estado),
    UNIQUE KEY uk_asiento (funciones_id, fila, numero)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de tickets
CREATE TABLE IF NOT EXISTS tickets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuarios_id INT NOT NULL,
    asientos_id INT NOT NULL,
    codigo VARCHAR(20) UNIQUE NOT NULL COMMENT 'Código único del ticket',
    qr_code LONGTEXT COMMENT 'Código QR en base64',
    valor_total DECIMAL(10, 2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'vigente' COMMENT 'vigente, usado, cancelado',
    fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_uso TIMESTAMP NULL,
    INDEX idx_usuario (usuarios_id),
    INDEX idx_asiento (asientos_id),
    INDEX idx_codigo (codigo),
    INDEX idx_estado (estado),
    INDEX idx_fecha (fecha_compra),
    FOREIGN KEY (usuarios_id) REFERENCES usuarios(id),
    FOREIGN KEY (asientos_id) REFERENCES asientos(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar usuarios iniciales
-- Password del admin: admin123
INSERT INTO usuarios (nombre, email, password, rol, documento) VALUES
('Administrador', 'admin@bonesfilms.com', '$2a$10$yUkopNmqHHtTK0Deab.Otu4/PTZAhu4VBt2TMxcrrnnboQT9Kj.BK', 'admin', '123456789'),
('Cliente General', 'cliente@bonesfilms.com', '$2y$10$not_real_hash_just_placeholder', 'usuario', '0000000000');

-- Insertar películas de ejemplo
INSERT INTO peliculas (titulo, genero, duracion, clasificacion, descripcion, imagen_url) VALUES
('Avatar', 'Ciencia Ficción', 162, 'PG-13', 'En el futuro, los marines son enviados a Pandora, una luna habitable, para explotar recursos valiosos.', 'https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg'),
('Dune: Parte Dos', 'Ciencia Ficción', 166, 'PG-13', 'Paul Atreides se une a los Fremen en un viaje espiritual y político mientras busca venganza contra los conspiradores que destruyeron a su familia.', 'https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nez7S.jpg'),
('El Señor de los Anillos', 'Fantasía', 178, 'PG-13', 'Un hobbit viaja para destruir un anillo mágico que podría destruir el mundo.', 'https://image.tmdb.org/t/p/w500/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg'),
('Interestelar', 'Ciencia Ficción', 169, 'PG-13', 'Astronautas viajan a través de un agujero de gusano cerca de Saturno en busca de un nuevo mundo habitable.', 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg'),
('Oppenheimer', 'Drama', 180, 'R', 'La historia del físico J. Robert Oppenheimer y su papel en el desarrollo de la bomba atómica.', 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg');

SELECT '✅ Base de datos BONESFILMS creada exitosamente' as mensaje;
