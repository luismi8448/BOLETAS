const pool = require('../db/conexion');
const bcrypt = require('bcrypt');
const { validateEmail, validatePhone } = require('../validators/contactValidator');

const cuenta = {};

// --- Helper Functions ---
/**
 * Verifica si el usuario existe
 * @param {number} userId - ID del usuario
 * @returns {Promise<boolean>}
 */
const userExists = async (userId) => {
    const { rowCount } = await pool.query(
        'SELECT 1 FROM usuario WHERE id_usu = $1', 
        [userId]
    );
    return rowCount > 0;
};

/**
 * Obtiene datos completos de un usuario
 * @param {number} userId - ID del usuario
 * @returns {Promise<Object>}
 */
const getUserData = async (userId) => {
    const query = `
        SELECT 
            u.id_usu,
            CONCAT(u.nombre, ' ', u.pr_ap, ' ', u.sg_ap) AS nom_completo,
            u.nro_ci, u.ext, 
            TO_CHAR(u.fecha_nac, 'DD-MM-YYYY') AS fecha_nac,
            u.correo_per, u.nro_cel, 
            u.id_tipo_personal, u.id_cargo, u.id_oficina,
            u.id_inmediato_sup, u.correo_inst, 
            u.fono_interno, u.foto,
            tp.nombre_tipo_personal,
            c.nombre_cargo,
            o.nombre_oficina
        FROM usuario u
        LEFT JOIN tipo_personal tp ON u.id_tipo_personal = tp.id_tipo_personal
        LEFT JOIN cargos c ON u.id_cargo = c.id_cargo
        LEFT JOIN oficina o ON u.id_oficina = o.id_oficina
        WHERE u.id_usu = $1`;
    
    const { rows } = await pool.query(query, [userId]);
    return rows[0];
};

// --- Controllers ---

/**
 * Modificar correo personal
 */
cuenta.modificarCorreoPersonal = async (req, res) => {
    const { id_usu } = req.params;
    const { correo_per } = req.body;

    try {
        if (!await userExists(id_usu)) {
            return res.status(404).json({ 
                success: false, 
                message: 'Usuario no encontrado' 
            });
        }

        if (!validateEmail(correo_per)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Correo electrónico no válido' 
            });
        }

        await pool.query(
            'UPDATE usuario SET correo_per = $1 WHERE id_usu = $2',
            [correo_per.toLowerCase(), id_usu]
        );

        res.json({ 
            success: true, 
            message: 'Correo personal actualizado' 
        });
    } catch (error) {
        console.error('Error al actualizar correo:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al actualizar correo' 
        });
    }
};

/**
 * Modificar número de celular
 */
cuenta.modificarNroCelular = async (req, res) => {
    const { id_usu } = req.params;
    const { nro_cel } = req.body;

    try {
        if (!await userExists(id_usu)) {
            return res.status(404).json({ 
                success: false, 
                message: 'Usuario no encontrado' 
            });
        }

        if (!validatePhone(nro_cel)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Número de celular no válido' 
            });
        }

        await pool.query(
            'UPDATE usuario SET nro_cel = $1 WHERE id_usu = $2',
            [nro_cel, id_usu]
        );

        res.json({ 
            success: true, 
            message: 'Número de celular actualizado' 
        });
    } catch (error) {
        console.error('Error al actualizar celular:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al actualizar celular' 
        });
    }
};

/**
 * Modificar teléfono interno
 */
cuenta.modificarFonoInterno = async (req, res) => {
    const { id_usu } = req.params;
    const { fono_interno } = req.body;

    try {
        if (!await userExists(id_usu)) {
            return res.status(404).json({ 
                success: false, 
                message: 'Usuario no encontrado' 
            });
        }

        await pool.query(
            'UPDATE usuario SET fono_interno = $1 WHERE id_usu = $2',
            [fono_interno, id_usu]
        );

        res.json({ 
            success: true, 
            message: 'Teléfono interno actualizado' 
        });
    } catch (error) {
        console.error('Error al actualizar teléfono interno:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al actualizar teléfono interno' 
        });
    }
};

/**
 * Modificar foto de perfil
 */
cuenta.modificarfoto = async (req, res) => {
    const { id_usu } = req.params;
    const { foto } = req.body;

    try {
        if (!await userExists(id_usu)) {
            return res.status(404).json({ 
                success: false, 
                message: 'Usuario no encontrado' 
            });
        }

        // Validar que la foto sea una URL válida o base64
        if (!foto || typeof foto !== 'string') {
            return res.status(400).json({ 
                success: false, 
                message: 'Foto no válida' 
            });
        }

        await pool.query(
            'UPDATE usuario SET foto = $1 WHERE id_usu = $2',
            [foto, id_usu]
        );

        res.json({ 
            success: true, 
            message: 'Foto de perfil actualizada' 
        });
    } catch (error) {
        console.error('Error al actualizar foto:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al actualizar foto' 
        });
    }
};

/**
 * Obtener datos de mi cuenta
 */
cuenta.datosMiCuenta = async (req, res) => {
    const { id_usu } = req.body;

    try {
        const userData = await getUserData(id_usu);
        
        if (!userData) {
            return res.status(404).json({ 
                success: false, 
                message: 'Usuario no encontrado' 
            });
        }

        res.json({ 
            success: true, 
            data: userData 
        });
    } catch (error) {
        console.error('Error al obtener datos de cuenta:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al obtener datos de cuenta' 
        });
    }
};

/**
 * Listar todas las cuentas (para administradores)
 */
cuenta.listarCuenta = async (req, res) => {
    try {
        const query = `
            SELECT 
                c.id_cuenta, c.usuario, 
                u.pr_nom, u.sg_nom, u.pr_ap, u.sg_ap, 
                u.nro_ci, u.ext, c.fecha_creacion, 
                c.en_linea, c.estado 
            FROM cuenta c
            JOIN usuario u ON u.id_usu = c.id_cuenta
            ORDER BY u.pr_ap, u.sg_ap`;
        
        const { rows } = await pool.query(query);
        
        res.json({ 
            success: true, 
            data: rows,
            count: rows.length 
        });
    } catch (error) {
        console.error('Error al listar cuentas:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al listar cuentas' 
        });
    }
};

/**
 * Editar estado de cuenta
 */
cuenta.editarCuentaEstado = async (req, res) => {
    const { id_cuenta } = req.params;
    const { estado } = req.body;

    try {
        const { rowCount } = await pool.query(
            'UPDATE cuenta SET estado = $1 WHERE id_cuenta = $2',
            [estado, id_cuenta]
        );

        if (rowCount === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Cuenta no encontrada' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Estado de cuenta actualizado' 
        });
    } catch (error) {
        console.error('Error al actualizar estado:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al actualizar estado' 
        });
    }
};

/**
 * Restablecer contraseña de cuenta
 */
cuenta.editarCuentaPassword = async (req, res) => {
    const { id_cuenta } = req.params;
    const { usuario, pass } = req.body;

    try {
        // Validar fortaleza de contraseña
        if (pass.length < 8) {
            return res.status(400).json({ 
                success: false, 
                message: 'La contraseña debe tener al menos 8 caracteres' 
            });
        }

        // Hash seguro de la contraseña
        const hashedPassword = await bcrypt.hash(pass, 10);

        const { rowCount } = await pool.query(
            'UPDATE cuenta SET usuario = LOWER($1), pass = $2 WHERE id_cuenta = $3',
            [usuario, hashedPassword, id_cuenta]
        );

        if (rowCount === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Cuenta no encontrada' 
            });
        }

        res.json({ 
            success: true, 
            message: 'Credenciales actualizadas' 
        });
    } catch (error) {
        console.error('Error al restablecer credenciales:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al restablecer credenciales' 
        });
    }
};

module.exports = cuenta;