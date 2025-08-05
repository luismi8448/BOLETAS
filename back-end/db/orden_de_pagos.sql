CREATE TABLE orden_pago(
    id_orden_pago SERIAL PRIMARY KEY,
    nro_orden INT UNIQUE NOT NULL,
    fecha_hora_orden_pago TIMESTAMP NOT NULL,
    gestion INT NOT NULL,
    aprobacion_daf BOOLEAN DEFAULT FALSE,
    aprobacion_direccion BOOLEAN DEFAULT FALSE,
    id_beneficiario INT REFERENCES beneficiarios(id_beneficiario),
    id_clase_gasto INT REFERENCES clase_gasto(id_clase_gasto) NOT NULL,
    concepto TEXT NOT NULL,
    literal TEXT,
    monto DECIMAL(12,2) NOT NULL CHECK (monto > 0),
    estado VARCHAR(20) DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'APROBADO', 'RECHAZADO', 'ANULADO')),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_orden_pago_gestion ON orden_pago(gestion);
CREATE INDEX idx_orden_pago_estado ON orden_pago(estado);

CREATE TABLE beneficiarios(
    id_beneficiario SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    ci_nit VARCHAR(20) NOT NULL UNIQUE,
    tipo VARCHAR(10) CHECK (tipo IN ('NATURAL', 'JURIDICO')),
    estado BOOLEAN DEFAULT TRUE
);

CREATE TABLE clase_gasto(
    id_clase_gasto SERIAL PRIMARY KEY,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    estado BOOLEAN DEFAULT TRUE
);

CREATE TABLE documento_respaldo(
    id_doc_respaldo SERIAL PRIMARY KEY,
    id_orden_pago INT REFERENCES orden_pago(id_orden_pago) ON DELETE CASCADE,
    tipo_documento VARCHAR(50) NOT NULL,
    archivo_path TEXT NOT NULL,
    hash_archivo TEXT, // Para integridad de archivos
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);