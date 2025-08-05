-- TABLAS.SQL - Estructura completa del sistema de boletas (versión corregida y actualizada)

-- =============================================
-- TABLAS MAESTRAS (CATÁLOGOS)
-- =============================================

-- TIPOS DE PERSONAL (versión actualizada)
CREATE TABLE tipo_personal (
    id_tipo_personal SERIAL PRIMARY KEY,
    nombre_tipo_personal VARCHAR(25) NOT NULL,
    descripcion TEXT,
    estado BOOLEAN DEFAULT true,
    timestamp TIMESTAMP DEFAULT current_timestamp
);

INSERT INTO tipo_personal (nombre_tipo_personal) VALUES 
('DIRECTOR EJECUTIVO'),
('PLANTA (ÍTEM)'),
('CONSULTOR DE LÍNEA'),
('GUARDIA DE SEGURIDAD'),
('PASANTE (PRACTICANTE)');

-- OFICINAS/DEPARTAMENTOS
CREATE TABLE oficina (
    id_oficina SERIAL PRIMARY KEY,
    nombre_oficina VARCHAR(50) NOT NULL,
    sigla_oficina VARCHAR(10) NOT NULL,
    descripcion TEXT,
    estado BOOLEAN DEFAULT true,
    fecha_creacion TIMESTAMP DEFAULT current_timestamp
);

INSERT INTO oficina (nombre_oficina, sigla_oficina) VALUES
('DIRECCIÓN EJECUTIVA', 'D.E.'),
('DEPARTAMENTO ADMINISTRATIVO FINANCIERO', 'D.A.F.'),
('UNIDAD DE AUDITORÍA INTERNA', 'U.A.I.'),
('UNIDAD DE ASESORÍA LEGAL', 'U.A.L.'),
('DEPARTAMENTO TÉCNICO', 'D.T.'),
('DEPARTAMENTO SOCIAL', 'D.S.'),
('DIVISIÓN DE PRÉSTAMOS', 'D.P.'),
('DIVISIÓN DE CONTABILIDAD', 'D.C.'),
('RECURSOS HUMANOS', 'RR.HH.'),
('SISTEMAS', 'SIS.');

-- NIVELES DE CARGO
CREATE TABLE nivel_cargo (
    id_nivel_cargo SERIAL PRIMARY KEY,
    nombre_nivel_cargo VARCHAR(50) NOT NULL,
    descripcion TEXT,
    estado BOOLEAN DEFAULT true,
    fecha_creacion TIMESTAMP DEFAULT current_timestamp
);

INSERT INTO nivel_cargo (nombre_nivel_cargo) VALUES
('JEFE'),
('DEPENDIENTE');

-- CARGOS
CREATE TABLE cargos (
    id_cargo SERIAL PRIMARY KEY,
    nombre_cargo TEXT NOT NULL,
    descripcion TEXT,
    estado BOOLEAN DEFAULT true,
    fecha_creacion TIMESTAMP DEFAULT current_timestamp
);

INSERT INTO cargos (nombre_cargo) VALUES 
('DIRECTOR EJECUTIVO'),
('SECRETARIA DIRECCIÓN'),
('AUXILIAR DE SERVICIOS'),
('JEFE UNIDAD DE AUDITORIA INTERNA'),
('AUDITOR INTERNO 1'),
('JEFE DEPARTAMENTO ADMINISTRATIVO FINANCIERO'),
('ASISTENTE LEGAL 1'),
('ASISTENTE LEGAL 2'),
('ABOGADO ADMINISTRATIVO I'),
('TECNICO RECURSOS HUMANOS');

-- =============================================
-- TABLAS PRINCIPALES
-- =============================================

-- USUARIOS (versión corregida)
CREATE TABLE usuario (
    id_usu SERIAL PRIMARY KEY,
    -- Datos personales
    nombre VARCHAR(50) NOT NULL,
    pr_ap VARCHAR(35) NOT NULL,
    sg_ap VARCHAR(35),
    nro_ci VARCHAR(10) NOT NULL,
    ext VARCHAR(2) NOT NULL,
    fecha_nac DATE,
    sexo VARCHAR(10),
    correo_per VARCHAR(50),
    nro_cel VARCHAR(10),
    -- Datos laborales
    tipo_per INTEGER REFERENCES tipo_personal(id_tipo_personal),
    cargo INTEGER REFERENCES cargos(id_cargo),
    oficina INTEGER REFERENCES oficina(id_oficina),
    nivel_cargo INTEGER REFERENCES nivel_cargo(id_nivel_cargo),
    inmediato_sup INTEGER REFERENCES usuario(id_usu),
    correo_inst VARCHAR(50),
    fono_interno VARCHAR(10),
    -- Autenticación
    usuario VARCHAR(35) UNIQUE NOT NULL,
    pass TEXT NOT NULL, -- Cambiado de CHAR(60) a TEXT para flexibilidad
    -- Estado y metadatos
    foto TEXT, -- Cambiado de BOOLEAN a TEXT para URL/base64
    en_linea BOOLEAN DEFAULT false,
    estado BOOLEAN DEFAULT true,
    notificaciones INTEGER DEFAULT 0,
    timestamp TIMESTAMP DEFAULT current_timestamp
);

-- PERMISOS (versión actualizada)
CREATE TABLE permisos (
    id_permisos SERIAL PRIMARY KEY,
    id_usu INTEGER REFERENCES usuario(id_usu) UNIQUE NOT NULL,
    -- Módulos
    comunicados BOOLEAN DEFAULT false,
    comunicados_adm BOOLEAN DEFAULT false,
    biometrico BOOLEAN DEFAULT false,
    biometrico_adm BOOLEAN DEFAULT false,
    boletas BOOLEAN DEFAULT false,
    boletas_habilitar BOOLEAN DEFAULT false,
    boletas_autorizar BOOLEAN DEFAULT false,
    usuarios_adm BOOLEAN DEFAULT false,
    usuarios_permisos BOOLEAN DEFAULT false,
    -- Auditoría
    timestamp TIMESTAMP DEFAULT current_timestamp
);

-- BOLETAS (versión corregida y actualizada)
CREATE TABLE boleta (
    id_boleta SERIAL PRIMARY KEY,
    -- Numeración
    nro_boleta INTEGER NOT NULL,
    gestion INTEGER NOT NULL,
    -- Tipo y fechas
    tipo_boleta VARCHAR(15) CHECK (tipo_boleta IN ('OFICIAL', 'PARTICULAR')),
    fecha_solicitud TIMESTAMP DEFAULT current_timestamp,
    fecha_salida DATE NOT NULL,
    -- Horarios
    hora_salida_sol TIME NOT NULL,
    hora_retorno_sol TIME NOT NULL,
    hora_salida TIME,
    hora_retorno TIME,
    -- Tiempo calculado
    tiempo_salida_retorno INTERVAL,
    -- Motivos
    destino_salida TEXT NOT NULL,
    justificacion TEXT NOT NULL,
    observaciones TEXT,
    -- Relaciones
    id_usu INTEGER REFERENCES usuario(id_usu) NOT NULL,
    id_inmediato_sup INTEGER REFERENCES usuario(id_usu),
    id_jefe_depto INTEGER REFERENCES usuario(id_usu),
    id_director_ejecutivo INTEGER REFERENCES usuario(id_usu),
    -- Aprobaciones
    aprob_inmediato_sup BOOLEAN DEFAULT NULL,
    fecha_hora_aprob_inmediato_sup TIMESTAMP,
    aprob_jefe_depto BOOLEAN DEFAULT NULL,
    fecha_hora_aprob_jefe_depto TIMESTAMP,
    aprob_director_ejecutivo BOOLEAN DEFAULT NULL,
    fecha_hora_aprob_director_ejecutivo TIMESTAMP,
    -- Recepción
    recepcion BOOLEAN DEFAULT false,
    fecha_hora_recepcion TIMESTAMP,
    -- Estado
    envio BOOLEAN DEFAULT false,
    estado VARCHAR(20) DEFAULT 'PENDIENTE' CHECK (
        estado IN ('PENDIENTE', 'APROBADO', 'RECHAZADO', 'FINALIZADO')
    )
);

-- VISITAS (versión actualizada)
CREATE TABLE visitas (
    id_visita SERIAL PRIMARY KEY,
    -- Datos visitante
    nombre_completo VARCHAR(100) NOT NULL,
    nro_ci VARCHAR(10) NOT NULL,
    ext VARCHAR(2) NOT NULL,
    correo_per VARCHAR(50),
    nro_cel VARCHAR(10),
    -- Registro
    fecha_hora_ingreso TIMESTAMP NOT NULL DEFAULT current_timestamp,
    fecha_hora_salida TIMESTAMP,
    -- Destino
    entidad_origen TEXT NOT NULL,
    oficina_destino TEXT NOT NULL,
    motivo TEXT NOT NULL,
    observaciones TEXT,
    -- Estado
    estado BOOLEAN DEFAULT true,
    -- Auditoría
    registro_usuario INTEGER REFERENCES usuario(id_usu),
    timestamp TIMESTAMP DEFAULT current_timestamp
);

-- BIOMÉTRICO (versión corregida)
CREATE TABLE biometrico (
    id_registro SERIAL PRIMARY KEY,
    id_usu INTEGER REFERENCES usuario(id_usu),
    nro_ci VARCHAR(10) NOT NULL,
    nom_completo TEXT NOT NULL,
    fecha DATE NOT NULL,
    horario TEXT,
    hora_ent TIME,
    hora_sal TIME,
    marc_ent TIMESTAMP,
    marc_sal TIMESTAMP,
    tardanza INTERVAL,
    documentos TEXT,
    otros1 TEXT,
    otros2 TEXT,
    observaciones TEXT,
    -- Auditoría
    registro_usuario INTEGER REFERENCES usuario(id_usu),
    timestamp TIMESTAMP DEFAULT current_timestamp
);

-- COMUNICADOS (versión actualizada)
CREATE TABLE comunicado (
    id_com SERIAL PRIMARY KEY,
    -- Contenido
    fecha_pub DATE NOT NULL,
    tipo_doc VARCHAR(25) NOT NULL,
    descripcion TEXT NOT NULL,
    archivo TEXT NOT NULL,
    -- Estado
    estado BOOLEAN DEFAULT true,
    -- Publicador
    id_usu_pub INTEGER REFERENCES usuario(id_usu) NOT NULL,
    nom_usu_pub VARCHAR(100) NOT NULL,
    -- Destino
    destino VARCHAR(100) NOT NULL,
    -- Auditoría
    ts TIMESTAMP DEFAULT current_timestamp
);

-- DOCUMENTOS (tabla añadida)
CREATE TABLE documentos (
    id_documento SERIAL PRIMARY KEY,
    id_usu INTEGER REFERENCES usuario(id_usu) NOT NULL,
    tipo_documento VARCHAR(50) NOT NULL,
    nombre_archivo TEXT NOT NULL,
    fecha_subida TIMESTAMP DEFAULT current_timestamp,
    tamano_archivo INTEGER,
    estado VARCHAR(10) DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO', 'INACTIVO'))
);

-- BITACORA (versión actualizada)
CREATE TABLE bitacora (
    id_bitacora SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuario(id_usu) NOT NULL,
    accion TEXT NOT NULL,
    modulo VARCHAR(50) NOT NULL,
    fecha_hora TIMESTAMP DEFAULT current_timestamp,
    ip VARCHAR(45)
);

-- PUBLICACIONES (tabla añadida)
CREATE TABLE publicacion (
    id_publicacion SERIAL PRIMARY KEY,
    fecha_pub TIMESTAMP NOT NULL,
    tipo_doc VARCHAR(25) NOT NULL,
    descripcion TEXT NOT NULL,
    destino VARCHAR(100) NOT NULL,
    estado BOOLEAN DEFAULT true
);

-- PUBLICACION_USU (tabla de relación añadida)
CREATE TABLE publicacion_usu (
    id_publicacion_usu SERIAL PRIMARY KEY,
    id_publicacion INTEGER REFERENCES publicacion(id_publicacion) NOT NULL,
    id_usu INTEGER REFERENCES usuario(id_usu) NOT NULL,
    lectura BOOLEAN DEFAULT false,
    UNIQUE(id_publicacion, id_usu)
);

-- =============================================
-- DATOS DE EJEMPLO
-- =============================================

-- USUARIO JEFE (Director Ejecutivo)
INSERT INTO usuario (
    nombre, pr_ap, sg_ap, nro_ci, ext, fecha_nac, sexo, 
    correo_per, nro_cel, tipo_per, cargo, oficina, nivel_cargo,
    correo_inst, fono_interno, usuario, pass, foto
) VALUES (
    'Juan Carlos', 'Mendoza', 'Rojas', '1234567', 'LP', '1975-05-10', 'MASCULINO',
    'juan.mendoza@gmail.com', '77711111',
    (SELECT id_tipo_personal FROM tipo_personal WHERE nombre_tipo_personal = 'DIRECTOR EJECUTIVO'),
    (SELECT id_cargo FROM cargos WHERE nombre_cargo = 'DIRECTOR EJECUTIVO'),
    (SELECT id_oficina FROM oficina WHERE nombre_oficina = 'DIRECCIÓN EJECUTIVA'),
    (SELECT id_nivel_cargo FROM nivel_cargo WHERE nombre_nivel_cargo = 'JEFE'),
    'jmendoza@institucion.bo', '1000', 'jmendoza',
    '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrYV8XJjXvW7W6JZ6Q6Jz9Q0QYzQ0O', -- admin123
    'https://ejemplo.com/fotos/jmendoza.jpg'
);

-- USUARIO DEPENDIENTE (Asistente Legal)
INSERT INTO usuario (
    nombre, pr_ap, sg_ap, nro_ci, ext, fecha_nac, sexo, 
    correo_per, nro_cel, tipo_per, cargo, oficina, nivel_cargo,
    inmediato_sup, correo_inst, fono_interno, usuario, pass, foto
) VALUES (
    'Ana María', 'Fuentes', 'Paz', '9876543', 'LP', '1990-08-20', 'FEMENINO',
    'ana.fuentes@gmail.com', '77722222',
    (SELECT id_tipo_personal FROM tipo_personal WHERE nombre_tipo_personal = 'PLANTA (ÍTEM)'),
    (SELECT id_cargo FROM cargos WHERE nombre_cargo = 'ASISTENTE LEGAL 1'),
    (SELECT id_oficina FROM oficina WHERE nombre_oficina = 'UNIDAD DE ASESORÍA LEGAL'),
    (SELECT id_nivel_cargo FROM nivel_cargo WHERE nombre_nivel_cargo = 'DEPENDIENTE'),
    (SELECT id_usu FROM usuario WHERE usuario = 'jmendoza'),
    'afuentes@institucion.bo', '2101', 'afuentes',
    '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrYV8XJjXvW7W6JZ6Q6Jz9Q0QYzQ0O', -- user1234
    'https://ejemplo.com/fotos/afuentes.jpg'
);

-- PERMISOS PARA LOS USUARIOS
INSERT INTO permisos (id_usu, usuarios_adm, usuarios_permisos, boletas_autorizar) VALUES
((SELECT id_usu FROM usuario WHERE usuario = 'jmendoza'), true, true, true);

INSERT INTO permisos (id_usu, boletas) VALUES
((SELECT id_usu FROM usuario WHERE usuario = 'afuentes'), true);

-- BOLETA DE EJEMPLO (Pendiente)
INSERT INTO boleta (
    nro_boleta, gestion, tipo_boleta, fecha_salida, 
    hora_salida_sol, hora_retorno_sol, destino_salida, 
    justificacion, id_usu, id_inmediato_sup, envio
) VALUES (
    1, 2023, 'PARTICULAR', CURRENT_DATE + INTERVAL '2 days',
    '09:00:00', '12:00:00', 'Banco Central - Trámite personal',
    'Renovación de pasaporte',
    (SELECT id_usu FROM usuario WHERE usuario = 'afuentes'),
    (SELECT id_usu FROM usuario WHERE usuario = 'jmendoza'),
    true
);

-- BOLETA DE EJEMPLO (Aprobada)
INSERT INTO boleta (
    nro_boleta, gestion, tipo_boleta, fecha_salida, 
    hora_salida_sol, hora_retorno_sol, destino_salida, 
    justificacion, id_usu, aprob_inmediato_sup,
    fecha_hora_aprob_inmediato_sup, envio, estado
) VALUES (
    2, 2023, 'OFICIAL', CURRENT_DATE + INTERVAL '3 days',
    '14:00:00', '17:30:00', 'Ministerio de Gobierno',
    'Reunión de coordinación interinstitucional',
    (SELECT id_usu FROM usuario WHERE usuario = 'jmendoza'),
    true, CURRENT_TIMESTAMP, true, 'APROBADO'
);

-- VISITA DE EJEMPLO
INSERT INTO visita (
    nombre_completo, nro_ci, ext, correo_per, nro_cel,
    fecha_ingreso, hora_ingreso, entidad_origen,
    oficina_destino, motivo, registro_usuario
) VALUES (
    'Carlos Andrés Flores', '5432167', 'LP', 'carlos.flores@mail.com', '70012345',
    CURRENT_DATE, '10:30:00', 'Ministerio de Economía',
    'Dirección Ejecutiva', 'Entrega de documentos', 
    (SELECT id_usu FROM usuario WHERE usuario = 'afuentes')
);

-- REGISTRO BIOMÉTRICO
INSERT INTO biometrico (
    id_usu, nro_ci, nom_completo, fecha, horario,
    hora_ent, hora_sal, marc_ent, tardanza,
    registro_usuario
) VALUES (
    (SELECT id_usu FROM usuario WHERE usuario = 'afuentes'),
    '9876543', 'Ana María Fuentes Paz', CURRENT_DATE, '08:00-16:00',
    '08:05:00', '16:10:00', CURRENT_TIMESTAMP, '5 minutes',
    (SELECT id_usu FROM usuario WHERE usuario = 'jmendoza')
);

-- COMUNICADO DE EJEMPLO
INSERT INTO comunicado (
    fecha_pub, tipo_doc, descripcion, archivo,
    id_usu_pub, nom_usu_pub, destino
) VALUES (
    CURRENT_DATE, 'COMUNICADO', 'Suspensión de labores por mantenimiento', '/comunicados/com_001.pdf',
    (SELECT id_usu FROM usuario WHERE usuario = 'jmendoza'),
    'Juan Mendoza Rojas', 'TODOS'
);

-- DOCUMENTO DE EJEMPLO
INSERT INTO documentos (
    id_usu, tipo_documento, nombre_archivo, tamano_archivo
) VALUES (
    (SELECT id_usu FROM usuario WHERE usuario = 'afuentes'),
    'CONTRATO', 'contrato_afuentes.pdf', 1024
);

-- REGISTRO DE BITÁCORA
INSERT INTO bitacora (
    usuario_id, accion, modulo, ip
) VALUES (
    (SELECT id_usu FROM usuario WHERE usuario = 'jmendoza'),
    'Inicio de sesión', 'Autenticación', '192.168.1.1'
);

-- PUBLICACION DE EJEMPLO
INSERT INTO publicacion (
    fecha_pub, tipo_doc, descripcion, destino
) VALUES (
    CURRENT_DATE, 'MEMORANDUM', 'Recordatorio reunión mensual', 'TODOS'
);

-- RELACION PUBLICACION-USUARIO
INSERT INTO publicacion_usu (
    id_publicacion, id_usu
) VALUES (
    (SELECT id_publicacion FROM publicacion ORDER BY id_publicacion DESC LIMIT 1),
    (SELECT id_usu FROM usuario WHERE usuario = 'afuentes')
);