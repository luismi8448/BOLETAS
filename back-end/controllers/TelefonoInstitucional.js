const pool = require('../db/conexion');
const telefonos = {};

/**
 * Lista todos los teléfonos institucionales con información adicional
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 */
telefonos.listarTelefonos = async (req, res) => {
    try {
        // Obtener el mes actual (1-12)
        const currentMonth = new Date().getMonth() + 1;

        // Consulta optimizada con JOINs para evitar el problema N+1
        const query = `
            SELECT 
                u.id_usu,
                CONCAT(u.nombre, ' ', u.pr_ap, ' ', u.sg_ap) AS nombre_completo,
                u.sexo,
                u.fecha_nac,
                u.id_cargo,
                u.id_oficina,
                u.foto,
                u.correo_inst,
                u.fono_interno,
                c.nombre_cargo,
                o.nombre_oficina,
                EXTRACT(MONTH FROM u.fecha_nac) = $1 AS cumpleanio
            FROM 
                usuario u
            LEFT JOIN 
                cargos c ON u.id_cargo = c.id_cargo
            LEFT JOIN 
                oficina o ON u.id_oficina = o.id_oficina
            WHERE 
                u.estado = true
            ORDER BY 
                u.nombre ASC
        `;

        const result = await pool.query(query, [currentMonth]);
        
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Error en listarTelefonos:', error);
        res.status(500).json({
            message: 'Error al listar teléfonos institucionales',
            error: error.message
        });
    }
};

module.exports = telefonos; 