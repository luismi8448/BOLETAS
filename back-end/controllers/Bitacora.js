const pool = require('../db/conexion');
const bitacora = {};

/**
 * Obtiene el nombre completo de un usuario por su ID
 * @param {number} userId - ID del usuario
 * @returns {Promise<string>} - Nombre completo del usuario
 */
const getUserFullName = async (userId) => {
    try {
        const query = `
            SELECT concat(nombre, ' ', pr_ap, ' ', sg_ap) as nombre_completo 
            FROM usuario 
            WHERE id_usu = $1`;
        
        const { rows } = await pool.query(query, [userId]);
        return rows[0]?.nombre_completo || 'Usuario desconocido';
    } catch (error) {
        console.error('Error al obtener nombre de usuario:', error);
        return 'Error al obtener nombre';
    }
};

/**
 * Lista todas las entradas de bitácora con información de usuario
 */
bitacora.listarBitacora = async (req, res) => {
    try {
        // Consulta principal de bitácora
        const query = `
            SELECT 
                id_bitacora,
                id_personal,
                accion_realizada,
                ip_equipo,
                TO_CHAR(fecha_hora, 'dd-mm-yyyy') as fecha,
                TO_CHAR(fecha_hora, 'HH24:MI:SS') as hora
            FROM bitacora 
            ORDER BY id_bitacora DESC
            LIMIT 100`; // Limitar resultados para paginación
        
        const { rows } = await pool.query(query);
        
        // Enriquecer datos con nombres de usuario (mejorado para performance)
        const entriesWithUsers = await Promise.all(
            rows.map(async entry => ({
                ...entry,
                nombre_usuario: await getUserFullName(entry.id_personal)
            }))
        );

        res.status(200).json({
            success: true,
            data: entriesWithUsers,
            count: entriesWithUsers.length
        });
    } catch (error) {
        console.error('Error en listarBitacora:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener registros de bitácora',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Añade una nueva entrada a la bitácora
 */
bitacora.adicionarBitacora = async (req, res) => {
    const { id_usu, accion_realizada } = req.body;
    const ip = req.ip || req.headers['x-forwarded-for'] || 'IP desconocida';

    try {
        // Validación básica
        if (!id_usu || !accion_realizada) {
            return res.status(400).json({
                success: false,
                message: 'Datos incompletos'
            });
        }

        const query = `
            INSERT INTO bitacora 
                (id_personal, accion_realizada, ip_equipo) 
            VALUES ($1, $2, $3) 
            RETURNING id_bitacora`;
        
        const values = [id_usu, accion_realizada, ip];
        
        const { rows } = await pool.query(query, values);

        res.status(201).json({
            success: true,
            message: 'Entrada de bitácora registrada',
            bitacoraId: rows[0].id_bitacora
        });
    } catch (error) {
        console.error('Error en adicionarBitacora:', error);
        res.status(500).json({
            success: false,
            message: 'Error al registrar en bitácora'
        });
    }
};

module.exports = bitacora;