const pool = require('../db/conexion');
const documentos = {};

/**
 * Lista todos los documentos de un usuario
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
documentos.listarDocumentos = async (req, res) => {
    const { id_usu } = req.body;

    try {
        // Validar que el ID de usuario sea numérico
        if (!id_usu || isNaN(Number(id_usu))) {
            return res.status(400).json({
                success: false,
                message: 'ID de usuario no válido'
            });
        }

        // Consulta segura con parámetros
        const query = `
            SELECT 
                id_documento,
                id_usu,
                tipo_documento,
                nombre_archivo,
                fecha_subida,
                TO_CHAR(fecha_subida, 'DD-MM-YYYY HH24:MI') AS fecha_subida_formateada,
                tamano_archivo,
                estado
            FROM documentos 
            WHERE id_usu = $1
            ORDER BY id_documento DESC
            LIMIT 100`; // Limitar resultados para paginación

        const { rows } = await pool.query(query, [id_usu]);

        res.status(200).json({
            success: true,
            data: rows,
            count: rows.length
        });
    } catch (error) {
        console.error('Error al listar documentos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener documentos',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Sube un nuevo documento para un usuario
 */
documentos.subirDocumento = async (req, res) => {
    const { id_usu } = req.body;
    const { tipo_documento, nombre_archivo, tamano_archivo } = req.body;

    try {
        // Validaciones básicas
        if (!id_usu || !tipo_documento || !nombre_archivo) {
            return res.status(400).json({
                success: false,
                message: 'Datos incompletos'
            });
        }

        const query = `
            INSERT INTO documentos (
                id_usu,
                tipo_documento,
                nombre_archivo,
                tamano_archivo,
                fecha_subida,
                estado
            ) VALUES ($1, $2, $3, $4, NOW(), 'ACTIVO')
            RETURNING id_documento`;

        const values = [
            id_usu,
            tipo_documento,
            nombre_archivo,
            tamano_archivo || 0
        ];

        const { rows } = await pool.query(query, values);

        res.status(201).json({
            success: true,
            message: 'Documento subido exitosamente',
            data: {
                id_documento: rows[0].id_documento
            }
        });
    } catch (error) {
        console.error('Error al subir documento:', error);
        res.status(500).json({
            success: false,
            message: 'Error al subir documento'
        });
    }
};

/**
 * Elimina un documento (cambia estado a INACTIVO)
 */
documentos.eliminarDocumento = async (req, res) => {
    const { id_documento } = req.params;
    const { id_usu } = req.body;

    try {
        // Verificar que el documento pertenece al usuario
        const verifyQuery = `
            SELECT 1 FROM documentos 
            WHERE id_documento = $1 AND id_usu = $2`;
        
        const verifyResult = await pool.query(verifyQuery, [id_documento, id_usu]);

        if (verifyResult.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Documento no encontrado o no pertenece al usuario'
            });
        }

        // Actualizar estado
        const updateQuery = `
            UPDATE documentos 
            SET estado = 'INACTIVO' 
            WHERE id_documento = $1
            RETURNING id_documento`;
        
        const { rows } = await pool.query(updateQuery, [id_documento]);

        res.status(200).json({
            success: true,
            message: 'Documento marcado como eliminado',
            data: {
                id_documento: rows[0].id_documento
            }
        });
    } catch (error) {
        console.error('Error al eliminar documento:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar documento'
        });
    }
};

module.exports = documentos;