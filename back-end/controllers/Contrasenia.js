const pool = require('../db/conexion');
const bcrypt = require('bcrypt');
const { validatePassword } = require('../validators/passwordValidator');

const contrasenia = {};

/**
 * Cambia la contraseña de un usuario
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
contrasenia.cambiarContrasenia = async (req, res) => {
    const { id_usu, nuevaContraseña, confirmacionContraseña } = req.body;

    try {
        // Validar datos de entrada
        const validation = validatePassword(nuevaContraseña, confirmacionContraseña);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: 'Validación fallida',
                errors: validation.errors
            });
        }

        // Verificar que el usuario existe
        const userCheck = await pool.query('SELECT id_usu FROM usuario WHERE id_usu = $1', [id_usu]);
        if (userCheck.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        // Hash seguro de la contraseña
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(nuevaContraseña, saltRounds);

        // Actualizar contraseña en la base de datos
        await pool.query(
            'UPDATE usuario SET pass = $1 WHERE id_usu = $2',
            [hashedPassword, id_usu]
        );

        res.status(200).json({
            success: true,
            message: 'Contraseña actualizada exitosamente'
        });
    } catch (error) {
        console.error('Error al cambiar contraseña:', error);
        res.status(500).json({
            success: false,
            message: 'Error al cambiar la contraseña',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

module.exports = contrasenia;