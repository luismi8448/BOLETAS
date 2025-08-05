const pool = require('../db/conexion');
const { validateCargoData } = require('../validators/cargoValidator'); // Asumiendo que crearemos un validador

const cargos = {};

/**
 * Lista todos los cargos ordenados por ID descendente
 */
cargos.listarCargos = async (req, res) => {
    try {
        const query = `
            SELECT id_cargo, nombre_cargo 
            FROM cargos 
            ORDER BY id_cargo DESC
            LIMIT 1000`; // Limitar resultados para evitar sobrecarga
        
        const { rows } = await pool.query(query);
        
        res.status(200).json({
            success: true,
            data: rows,
            count: rows.length
        });
    } catch (error) {
        console.error('Error al listar cargos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener la lista de cargos',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Crea un nuevo cargo
 */
cargos.adicionarCargos = async (req, res) => {
    const { nombre_cargo } = req.body;

    try {
        // Validación de datos
        const validation = validateCargoData({ nombre_cargo });
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: 'Datos inválidos',
                errors: validation.errors
            });
        }

        const query = `
            INSERT INTO cargos (nombre_cargo) 
            VALUES (UPPER($1))
            RETURNING id_cargo, nombre_cargo`;
        
        const { rows } = await pool.query(query, [nombre_cargo]);

        res.status(201).json({
            success: true,
            message: 'Cargo creado exitosamente',
            data: rows[0]
        });
    } catch (error) {
        console.error('Error al crear cargo:', error);
        
        // Manejo específico de errores de duplicados
        if (error.code === '23505') { // Código de error de unique violation en PostgreSQL
            return res.status(409).json({
                success: false,
                message: 'Ya existe un cargo con ese nombre'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error al crear el cargo'
        });
    }
};

/**
 * Actualiza un cargo existente
 */
cargos.modificarCargos = async (req, res) => {
    const { id_cargo, nombre_cargo } = req.body;

    try {
        // Validación de datos
        const validation = validateCargoData({ nombre_cargo, id_cargo });
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: 'Datos inválidos',
                errors: validation.errors
            });
        }

        const query = `
            UPDATE cargos 
            SET nombre_cargo = UPPER($1)
            WHERE id_cargo = $2
            RETURNING id_cargo, nombre_cargo`;
        
        const { rowCount, rows } = await pool.query(query, [nombre_cargo, id_cargo]);

        if (rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Cargo no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Cargo actualizado exitosamente',
            data: rows[0]
        });
    } catch (error) {
        console.error('Error al actualizar cargo:', error);
        
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Ya existe un cargo con ese nombre'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error al actualizar el cargo'
        });
    }
};

module.exports = cargos;