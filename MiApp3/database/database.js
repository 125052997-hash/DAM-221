import * as SQLite from "expo-sqlite";

let dbInstance = null;

export async function getDatabase() {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync("usuarios.db");
  }
  return dbInstance;
}

export async function inicializarBaseDatos() {
  const db = await getDatabase();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
  -- =====================================================
-- BD: Banco de Tiempo y Talento
-- Proyecto Móvil - 2do Parcial
-- Correr completo en phpMyAdmin (pestaña SQL) o MySQL Workbench
-- =====================================================

DROP DATABASE IF EXISTS banco_tiempo_talento;
CREATE DATABASE banco_tiempo_talento CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE banco_tiempo_talento;

-- =====================================================
-- 1. TABLAS
-- =====================================================

CREATE TABLE usuarios (
    id_usuario      INT AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(80)  NOT NULL,
    correo          VARCHAR(100) NOT NULL UNIQUE,
    contrasena      VARCHAR(100) NOT NULL,
    rol             ENUM('Administrador','Usuario') NOT NULL DEFAULT 'Usuario',
    saldo_creditos  DECIMAL(6,2) NOT NULL DEFAULT 2.00,
    estatus         ENUM('Activo','Suspendido') NOT NULL DEFAULT 'Activo',
    fecha_registro  DATE NOT NULL
);

CREATE TABLE categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre       VARCHAR(50)  NOT NULL UNIQUE,
    descripcion  VARCHAR(150)
);

CREATE TABLE habilidades (
    id_habilidad INT AUTO_INCREMENT PRIMARY KEY,
    id_categoria INT NOT NULL,
    nombre       VARCHAR(60) NOT NULL,
    nivel        ENUM('Básico','Intermedio','Avanzado') NOT NULL DEFAULT 'Básico',
    FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
);

CREATE TABLE servicios (
    id_servicio   INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario    INT NOT NULL,
    id_habilidad  INT NOT NULL,
    titulo        VARCHAR(80)  NOT NULL,
    descripcion   VARCHAR(200),
    horas_credito DECIMAL(4,1) NOT NULL,
    estatus       ENUM('Pendiente','Validado','Rechazado') NOT NULL DEFAULT 'Pendiente',
    FOREIGN KEY (id_usuario)   REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_habilidad) REFERENCES habilidades(id_habilidad)
);

CREATE TABLE solicitudes (
    id_solicitud    INT AUTO_INCREMENT PRIMARY KEY,
    id_servicio     INT NOT NULL,
    id_solicitante  INT NOT NULL,
    fecha_solicitud DATE NOT NULL,
    horas           DECIMAL(4,1) NOT NULL,
    estatus         ENUM('Pendiente','Aceptada','Rechazada','Cancelada') NOT NULL DEFAULT 'Pendiente',
    FOREIGN KEY (id_servicio)    REFERENCES servicios(id_servicio),
    FOREIGN KEY (id_solicitante) REFERENCES usuarios(id_usuario)
);

CREATE TABLE intercambios (
    id_intercambio    INT AUTO_INCREMENT PRIMARY KEY,
    id_solicitud      INT NOT NULL UNIQUE,
    fecha_intercambio DATE NOT NULL,
    horas_realizadas  DECIMAL(4,1) NOT NULL,
    estatus           ENUM('En proceso','Completado','Cancelado') NOT NULL DEFAULT 'En proceso',
    FOREIGN KEY (id_solicitud) REFERENCES solicitudes(id_solicitud)
);

CREATE TABLE creditos (
    id_credito     INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario     INT NOT NULL,
    id_intercambio INT NULL,
    tipo           ENUM('Bono','Ganado','Gastado') NOT NULL,
    cantidad       DECIMAL(6,2) NOT NULL,
    fecha          DATE NOT NULL,
    FOREIGN KEY (id_usuario)     REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_intercambio) REFERENCES intercambios(id_intercambio)
);

CREATE TABLE calificaciones (
    id_calificacion INT AUTO_INCREMENT PRIMARY KEY,
    id_intercambio  INT NOT NULL,
    id_evaluador    INT NOT NULL,
    id_evaluado     INT NOT NULL,
    puntuacion      TINYINT NOT NULL,
    comentario      VARCHAR(150),
    fecha           DATE NOT NULL,
    CHECK (puntuacion BETWEEN 1 AND 5),
    FOREIGN KEY (id_intercambio) REFERENCES intercambios(id_intercambio),
    FOREIGN KEY (id_evaluador)   REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_evaluado)    REFERENCES usuarios(id_usuario)
);

CREATE TABLE favoritos (
    id_favorito INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario  INT NOT NULL,
    id_servicio INT NOT NULL,
    UNIQUE (id_usuario, id_servicio),
    FOREIGN KEY (id_usuario)  REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio)
);

CREATE TABLE reportes (
    id_reporte          INT AUTO_INCREMENT PRIMARY KEY,
    id_reportante       INT NOT NULL,
    id_usuario_reportado INT NOT NULL,
    id_servicio         INT NULL,
    motivo              VARCHAR(150) NOT NULL,
    estatus             ENUM('Abierto','En revisión','Resuelto') NOT NULL DEFAULT 'Abierto',
    fecha               DATE NOT NULL,
    FOREIGN KEY (id_reportante)        REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_usuario_reportado) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_servicio)          REFERENCES servicios(id_servicio)
);

-- =====================================================
-- 2. INSERTS (a todas las tablas)
-- =====================================================

INSERT INTO usuarios (nombre, correo, contrasena, rol, saldo_creditos, estatus, fecha_registro) VALUES
('Alain Garcia',   'alain@upq.edu.mx',  '123456', 'Administrador', 2.00, 'Activo', '2026-10-01'),
('Jose Angel Arteaga', 'jose@upq.edu.mx',   '123456', 'Usuario', 2.00, 'Activo', '2026-10-03'),
('Obed Martinez',  'obed@upq.edu.mx',   '123456', 'Usuario', 0.00, 'Activo', '2026-10-05'),
('Erick Olvera',   'erick@upq.edu.mx',  '123456', 'Usuario', 4.00, 'Activo', '2026-10-06'),
('Mariana Lopez',  'mariana@upq.edu.mx','123456', 'Usuario', 2.00, 'Activo', '2026-10-10');

INSERT INTO categorias (nombre, descripcion) VALUES
('Tecnología',          'Programación, soporte y mantenimiento de equipos'),
('Idiomas',             'Práctica y clases de idiomas'),
('Asesorías académicas','Ayuda con materias de la universidad'),
('Arte y música',       'Diseño, música y expresión artística');

INSERT INTO habilidades (id_categoria, nombre, nivel) VALUES
(1, 'Programación web',      'Intermedio'),
(1, 'Reparación de laptops', 'Básico'),
(2, 'Inglés conversacional', 'Intermedio'),
(3, 'Cálculo y álgebra',     'Avanzado'),
(4, 'Guitarra básica',       'Básico'),
(4, 'Diseño gráfico',        'Intermedio');

INSERT INTO servicios (id_usuario, id_habilidad, titulo, descripcion, horas_credito, estatus) VALUES
(2, 1, 'Ayuda con tu página web',      'Te ayudo con HTML, CSS y JavaScript',        2.0, 'Validado'),
(3, 3, 'Práctica de inglés',           'Conversación en inglés para mejorar fluidez', 1.0, 'Validado'),
(4, 4, 'Asesoría de cálculo',          'Derivadas, integrales y repaso para examen',  2.0, 'Validado'),
(5, 5, 'Clases de guitarra',           'Acordes básicos y primeras canciones',        1.0, 'Validado'),
(2, 6, 'Logo para tu proyecto',        'Diseño de logo sencillo para tu equipo',      3.0, 'Pendiente'),
(3, 2, 'Limpieza de laptop',           'Mantenimiento y limpieza de software',        2.0, 'Validado');

INSERT INTO solicitudes (id_servicio, id_solicitante, fecha_solicitud, horas, estatus) VALUES
(1, 3, '2026-11-02', 2.0, 'Aceptada'),
(3, 2, '2026-11-04', 2.0, 'Aceptada'),
(4, 4, '2026-11-10', 1.0, 'Aceptada'),
(2, 5, '2026-11-12', 1.0, 'Pendiente'),
(6, 4, '2026-11-13', 2.0, 'Rechazada');

INSERT INTO intercambios (id_solicitud, fecha_intercambio, horas_realizadas, estatus) VALUES
(1, '2026-11-03', 2.0, 'Completado'),
(2, '2026-11-05', 2.0, 'Completado'),
(3, '2026-11-11', 1.0, 'En proceso');

INSERT INTO creditos (id_usuario, id_intercambio, tipo, cantidad, fecha) VALUES
(2, NULL, 'Bono',    2.00, '2026-10-03'),
(3, NULL, 'Bono',    2.00, '2026-10-05'),
(4, NULL, 'Bono',    2.00, '2026-10-06'),
(5, NULL, 'Bono',    2.00, '2026-10-10'),
(2, 1,    'Ganado',  2.00, '2026-11-03'),
(3, 1,    'Gastado', 2.00, '2026-11-03'),
(4, 2,    'Ganado',  2.00, '2026-11-05'),
(2, 2,    'Gastado', 2.00, '2026-11-05');

INSERT INTO calificaciones (id_intercambio, id_evaluador, id_evaluado, puntuacion, comentario, fecha) VALUES
(1, 3, 2, 5, 'Muy buena explicación, me resolvió todo',  '2026-11-03'),
(1, 2, 3, 4, 'Puntual y con buena actitud',              '2026-11-03'),
(2, 2, 4, 5, 'Me ayudó un montón con el examen',         '2026-11-05');

INSERT INTO favoritos (id_usuario, id_servicio) VALUES
(3, 1),
(3, 3),
(2, 4),
(5, 1);

INSERT INTO reportes (id_reportante, id_usuario_reportado, id_servicio, motivo, estatus, fecha) VALUES
(3, 5, NULL, 'No se presentó a la cita acordada',          'Abierto',     '2026-11-14'),
(2, 4, 3,    'Llegó tarde a la asesoría',                  'Resuelto',    '2026-11-06'),
(4, 2, 5,    'La descripción del servicio es confusa',     'En revisión', '2026-11-15');

-- =====================================================
-- 3. CONSULTAS SIMPLES (3)
-- =====================================================

-- 3.1 Servicios validados ordenados por horas
SELECT id_servicio, titulo, horas_credito
FROM servicios
WHERE estatus = 'Validado'
ORDER BY horas_credito DESC;

-- 3.2 Usuarios activos con 2 o más créditos
SELECT nombre, correo, saldo_creditos
FROM usuarios
WHERE estatus = 'Activo' AND saldo_creditos >= 2
ORDER BY saldo_creditos DESC;

-- 3.3 Reportes que siguen abiertos
SELECT id_reporte, motivo, fecha
FROM reportes
WHERE estatus = 'Abierto';

-- =====================================================
-- 4. CONSULTAS CON INNER JOIN (3)
-- =====================================================

-- 4.1 Catálogo de servicios con su habilidad, categoría y quién lo ofrece
SELECT s.titulo, u.nombre AS ofrecido_por, h.nombre AS habilidad,
       c.nombre AS categoria, s.horas_credito
FROM servicios s
INNER JOIN usuarios u    ON s.id_usuario   = u.id_usuario
INNER JOIN habilidades h ON s.id_habilidad = h.id_habilidad
INNER JOIN categorias c  ON h.id_categoria = c.id_categoria
WHERE s.estatus = 'Validado';

-- 4.2 Solicitudes con el servicio pedido y el nombre del solicitante
SELECT sol.id_solicitud, u.nombre AS solicitante, s.titulo AS servicio,
       sol.horas, sol.estatus
FROM solicitudes sol
INNER JOIN servicios s ON sol.id_servicio    = s.id_servicio
INNER JOIN usuarios u  ON sol.id_solicitante = u.id_usuario;

-- 4.3 Promedio de calificaciones por usuario
SELECT u.nombre, ROUND(AVG(cal.puntuacion), 1) AS promedio,
       COUNT(*) AS total_calificaciones
FROM calificaciones cal
INNER JOIN usuarios u ON cal.id_evaluado = u.id_usuario
GROUP BY u.id_usuario, u.nombre
ORDER BY promedio DESC;

-- =====================================================
-- 5. PROCEDIMIENTOS ALMACENADOS (2)
-- =====================================================

DELIMITER $$

-- 5.1 Completa un intercambio: valida saldo, mueve créditos y los registra
CREATE PROCEDURE sp_completar_intercambio(IN p_id_intercambio INT)
BEGIN
    DECLARE v_estatus VARCHAR(20);
    DECLARE v_horas DECIMAL(4,1);
    DECLARE v_solicitante INT;
    DECLARE v_prestador INT;
    DECLARE v_saldo DECIMAL(6,2);

    SELECT i.estatus, i.horas_realizadas, sol.id_solicitante, s.id_usuario
    INTO v_estatus, v_horas, v_solicitante, v_prestador
    FROM intercambios i
    INNER JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
    INNER JOIN servicios s     ON sol.id_servicio = s.id_servicio
    WHERE i.id_intercambio = p_id_intercambio;

    SELECT saldo_creditos INTO v_saldo FROM usuarios WHERE id_usuario = v_solicitante;

    IF v_estatus <> 'En proceso' THEN
        SELECT 'El intercambio no está en proceso' AS mensaje;
    ELSEIF v_saldo < v_horas THEN
        SELECT 'Saldo de créditos insuficiente' AS mensaje;
    ELSE
        UPDATE usuarios SET saldo_creditos = saldo_creditos - v_horas WHERE id_usuario = v_solicitante;
        UPDATE usuarios SET saldo_creditos = saldo_creditos + v_horas WHERE id_usuario = v_prestador;

        INSERT INTO creditos (id_usuario, id_intercambio, tipo, cantidad, fecha)
        VALUES (v_solicitante, p_id_intercambio, 'Gastado', v_horas, CURDATE()),
               (v_prestador,   p_id_intercambio, 'Ganado',  v_horas, CURDATE());

        UPDATE intercambios SET estatus = 'Completado' WHERE id_intercambio = p_id_intercambio;
        SELECT 'Intercambio completado correctamente' AS mensaje;
    END IF;
END$$

-- 5.2 Resumen para el dashboard del administrador
CREATE PROCEDURE sp_dashboard_resumen()
BEGIN
    SELECT
        (SELECT COUNT(*) FROM usuarios WHERE rol = 'Usuario')          AS total_usuarios,
        (SELECT COUNT(*) FROM servicios WHERE estatus = 'Pendiente')   AS servicios_por_validar,
        (SELECT COUNT(*) FROM intercambios WHERE estatus = 'Completado') AS intercambios_completados,
        (SELECT COUNT(*) FROM reportes WHERE estatus <> 'Resuelto')    AS reportes_pendientes,
        (SELECT IFNULL(ROUND(AVG(puntuacion),1),0) FROM calificaciones) AS calificacion_promedio;
END$$

DELIMITER ;

-- Probar los procedimientos:
-- CALL sp_completar_intercambio(3);
-- CALL sp_dashboard_resumen();

  `);
  return db;
}