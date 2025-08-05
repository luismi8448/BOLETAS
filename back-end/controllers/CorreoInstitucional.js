const pool = require('../db/conexion');
const correos = {};

/**
 * Obtiene información de usuarios con sus correos institucionales
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
correos.listarCorreos = async (req, res) => {
    const currentMonth = new Date().getMonth() + 1; // Mes actual (1-12)

    try {
        // Consulta principal optimizada con JOINs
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
                c.nombre_cargo,
                o.nombre_oficina,
                EXTRACT(MONTH FROM u.fecha_nac) = $1 AS cumpleanio
            FROM usuario u
            LEFT JOIN cargos c ON u.id_cargo = c.id_cargo
            LEFT JOIN oficina o ON u.id_oficina = o.id_oficina
            WHERE u.estado = true
            ORDER BY u.nombre ASC`;

        const { rows } = await pool.query(query, [currentMonth]);

        res.status(200).json({
            success: true,
            data: rows,
            count: rows.length,
            currentMonth
        });
    } catch (error) {
        console.error('Error en listarCorreos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener la lista de correos',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

module.exports = correos;