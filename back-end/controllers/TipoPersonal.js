const pool = require('../db/conexion');

const tipoPersonal = {
    /**
     * Lista todos los tipos de personal
     * @param {Object} req - Objeto de solicitud
     * @param {Object} res - Objeto de respuesta
     */
    listarTipoPersonal: async (req, res) => {
        try {
            const result = await pool.query(
                "SELECT * FROM tipo_personal ORDER BY id_tipo_personal"
            );
            
            res.status(200).json({
                success: true,
                data: result.rows,
                count: result.rowCount
            });
        } catch (error) {
            console.error('Error en listarTipoPersonal:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener los tipos de personal',
                error: error.message
            });
        }
    }
};

module.exports = tipoPersonal;