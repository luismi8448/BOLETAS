const pool = require('../db/conexion');
const bcrypt = require('bcrypt');
const auth = {};

/**
 * Autenticación de usuario
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
auth.login = async (req, res) => {
    const { usuario, pass } = req.body;
    
    try {
        // Consulta segura con parámetros
        const userQuery = `
            SELECT id_usu, id_oficina, pass 
            FROM usuario 
            WHERE usuario = $1 AND estado = true`;
        
        const { rows } = await pool.query(userQuery, [usuario]);
        
        if (rows.length === 0) {
            return res.status(401).json({ error: "Credenciales inválidas" });
        }

        const user = rows[0];
        
        // Comparación segura de contraseñas (asumiendo que se migrará de md5 a bcrypt)
        const match = await bcrypt.compare(pass, user.pass);
        
        if (!match) {
            return res.status(401).json({ error: "Credenciales inválidas" });
        }

        // Eliminamos la contraseña del objeto de respuesta
        delete user.pass;
        
        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error("Error en autenticación:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
};

module.exports = auth;