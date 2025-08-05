const pool = require('../db/conexion');

const usuarios = {
    /**
     * Lista todos los usuarios con información completa
     */
    listarUsuarios: async (req, res) => {
        try {
            const query = `
                SELECT 
                    u.*,
                    CONCAT(u.nombre, ' ', u.pr_ap, ' ', u.sg_ap) AS nombre_completo,
                    TO_CHAR(u.fecha_nac, 'YYYY-MM-DD') AS fecha_nacimiento,
                    tp.nombre_tipo_personal,
                    c.nombre_cargo,
                    o.nombre_oficina,
                    nc.nombre_nivel_cargo,
                    CONCAT(sup.nombre, ' ', sup.pr_ap, ' ', sup.sg_ap) AS nombre_inm_sup
                FROM 
                    usuario u
                LEFT JOIN tipo_personal tp ON u.id_tipo_personal = tp.id_tipo_personal
                LEFT JOIN cargos c ON u.id_cargo = c.id_cargo
                LEFT JOIN oficina o ON u.id_oficina = o.id_oficina
                LEFT JOIN nivel_cargo nc ON u.id_nivel_cargo = nc.id_nivel_cargo
                LEFT JOIN usuario sup ON u.id_inmediato_sup = sup.id_usu
                ORDER BY u.id_usu DESC
            `;
            
            const result = await pool.query(query);
            res.status(200).json(result.rows);
        } catch (error) {
            console.error('Error en listarUsuarios:', error);
            res.status(500).json({
                success: false,
                message: 'Error al listar usuarios',
                error: error.message
            });
        }
    },

    /**
     * Crea un nuevo usuario
     */
    adicionarUsuarios: async (req, res) => {
        try {
            const {
                nombre, pr_ap, sg_ap, nro_ci, ext, fecha_nacimiento, sexo,
                correo_per, nro_cel, id_tipo_personal, id_cargo, id_oficina,
                id_nivel_cargo, id_inmediato_sup, correo_inst, fono_interno,
                foto, en_linea, estado
            } = req.body;

            const usuario_aux = pr_ap.replace(/\s+/g, '');
            const pass_aux = nro_ci;

            const query = `
                INSERT INTO usuario (
                    nombre, pr_ap, sg_ap, nro_ci, ext, fecha_nac, sexo,
                    correo_per, nro_cel, id_tipo_personal, id_cargo, id_oficina,
                    id_nivel_cargo, id_inmediato_sup, correo_inst, fono_interno,
                    usuario, pass, foto, en_linea, estado
                ) VALUES (
                    UPPER($1), UPPER($2), UPPER($3), $4, $5, $6, $7,
                    LOWER($8), $9, $10, $11, $12, $13, $14, LOWER($15),
                    $16, LOWER($17), md5($18), $19, $20, $21
                ) RETURNING id_usu
            `;

            const values = [
                nombre, pr_ap, sg_ap, nro_ci, ext, fecha_nacimiento, sexo,
                correo_per, nro_cel, id_tipo_personal, id_cargo, id_oficina,
                id_nivel_cargo, id_inmediato_sup, correo_inst, fono_interno,
                usuario_aux, pass_aux, foto, en_linea, estado
            ];

            const result = await pool.query(query, values);
            
            res.status(201).json({
                success: true,
                message: 'Usuario creado exitosamente',
                id_usu: result.rows[0].id_usu
            });
        } catch (error) {
            console.error('Error en adicionarUsuarios:', error);
            res.status(500).json({
                success: false,
                message: 'Error al crear usuario',
                error: error.message
            });
        }
    },

    /**
     * Actualiza un usuario existente
     */
    editarUsuarios: async (req, res) => {
        try {
            const {
                id_usu, nombre, pr_ap, sg_ap, nro_ci, ext, fecha_nacimiento,
                sexo, correo_per, nro_cel, correo_inst, foto, fono_interno,
                id_tipo_personal, id_cargo, id_oficina, id_nivel_cargo,
                id_inmediato_sup, estado
            } = req.body;

            const query = `
                UPDATE usuario SET
                    nombre = UPPER($1),
                    pr_ap = UPPER($2),
                    sg_ap = UPPER($3),
                    nro_ci = $4,
                    ext = $5,
                    fecha_nac = $6,
                    sexo = $7,
                    correo_per = LOWER($8),
                    nro_cel = $9,
                    correo_inst = LOWER($10),
                    foto = $11,
                    fono_interno = $12,
                    estado = $13,
                    id_tipo_personal = $14,
                    id_cargo = $15,
                    id_oficina = $16,
                    id_nivel_cargo = $17,
                    id_inmediato_sup = $18
                WHERE id_usu = $19
            `;

            const values = [
                nombre, pr_ap, sg_ap, nro_ci, ext, fecha_nacimiento, sexo,
                correo_per, nro_cel, correo_inst, foto, fono_interno, estado,
                id_tipo_personal, id_cargo, id_oficina, id_nivel_cargo,
                id_inmediato_sup, id_usu
            ];

            await pool.query(query, values);
            
            res.status(200).json({
                success: true,
                message: 'Usuario actualizado exitosamente'
            });
        } catch (error) {
            console.error('Error en editarUsuarios:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar usuario',
                error: error.message
            });
        }
    },

    /**
     * Elimina un usuario
     */
    eliminarUsuarios: async (req, res) => {
        try {
            const { id_usu } = req.params;
            
            await pool.query(
                'DELETE FROM usuario WHERE id_usu = $1', 
                [id_usu]
            );
            
            res.status(200).json({
                success: true,
                message: 'Usuario eliminado exitosamente'
            });
        } catch (error) {
            console.error('Error en eliminarUsuarios:', error);
            res.status(500).json({
                success: false,
                message: 'Error al eliminar usuario',
                error: error.message
            });
        }
    },

    /**
     * Lista usuarios para selección de inmediato superior
     */
    listarUsuariosInSup: async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT 
                    id_usu, 
                    CONCAT(nombre, ' ', pr_ap, ' ', sg_ap) AS nombre_inm_sup 
                FROM usuario 
                ORDER BY nombre ASC
            `);
            
            res.status(200).json({
                success: true,
                data: result.rows
            });
        } catch (error) {
            console.error('Error en listarUsuariosInSup:', error);
            res.status(500).json({
                success: false,
                message: 'Error al listar usuarios superiores',
                error: error.message
            });
        }
    },

    /**
     * Autentica un usuario
     */
    loginUsuario: async (req, res) => {
        try {
            const { usuario, pass } = req.body;
            
            const result = await pool.query(`
                SELECT id_usu 
                FROM usuario 
                WHERE usuario = $1 
                AND pass = md5($2) 
                AND estado = true
            `, [usuario, pass]);
            
            if (result.rows.length === 1) {
                res.status(200).json({
                    success: true,
                    id_usu: result.rows[0].id_usu
                });
            } else {
                res.status(401).json({
                    success: false,
                    message: 'Credenciales inválidas'
                });
            }
        } catch (error) {
            console.error('Error en loginUsuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error en el login',
                error: error.message
            });
        }
    },

    /**
     * Obtiene datos básicos del usuario logueado
     */
    datosUsuarioLogueado: async (req, res) => {
        try {
            const { id_usu } = req.body;
            
            const result = await pool.query(
                'SELECT usuario, foto FROM usuario WHERE id_usu = $1',
                [id_usu]
            );
            
            res.status(200).json({
                success: true,
                data: result.rows[0]
            });
        } catch (error) {
            console.error('Error en datosUsuarioLogueado:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener datos del usuario',
                error: error.message
            });
        }
    },

    /**
     * Actualiza estado en línea del usuario
     */
    actualizarEstadoEnLinea: async (req, res) => {
        try {
            const { id_usu, en_linea } = req.body;
            
            await pool.query(
                'UPDATE usuario SET en_linea = $1 WHERE id_usu = $2',
                [en_linea, id_usu]
            );
            
            res.status(200).json({
                success: true,
                message: `Usuario ${en_linea ? 'en línea' : 'fuera de línea'}`
            });
        } catch (error) {
            console.error('Error en actualizarEstadoEnLinea:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar estado',
                error: error.message
            });
        }
    },

    /**
     * Obtiene datos completos de un usuario
     */
    datosUsuario: async (req, res) => {
        try {
            const { id_usu } = req.body;
            
            const query = `
                SELECT 
                    u.*,
                    CONCAT(u.nombre, ' ', u.pr_ap, ' ', u.sg_ap) AS nombre_completo,
                    c.nombre_cargo AS ultimo_cargo,
                    o.nombre_oficina AS departamento,
                    CONCAT(sup.nombre, ' ', sup.pr_ap, ' ', sup.sg_ap) AS nombre_inmediato_sup,
                    sup_cargo.nombre_cargo AS cargo_inmediato_sup
                FROM 
                    usuario u
                LEFT JOIN cargos c ON u.id_cargo = c.id_cargo
                LEFT JOIN oficina o ON u.id_oficina = o.id_oficina
                LEFT JOIN usuario sup ON u.id_inmediato_sup = sup.id_usu
                LEFT JOIN cargos sup_cargo ON sup.id_cargo = sup_cargo.id_cargo
                WHERE u.id_usu = $1
            `;
            
            const result = await pool.query(query, [id_usu]);
            
            res.status(200).json({
                success: true,
                data: result.rows[0]
            });
        } catch (error) {
            console.error('Error en datosUsuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener datos del usuario',
                error: error.message
            });
        }
    },

    /**
     * Restablece usuario y contraseña
     */
    restablecerUsuPass: async (req, res) => {
        try {
            const { id_usu, pr_ap, nro_ci } = req.body;
            const pr_ap_aux = pr_ap.replace(/\s+/g, '');
            
            await pool.query(
                `UPDATE usuario 
                 SET usuario = LOWER($1), pass = md5($2) 
                 WHERE id_usu = $3`,
                [pr_ap_aux, nro_ci, id_usu]
            );
            
            res.status(200).json({
                success: true,
                message: 'Usuario y contraseña restablecidos'
            });
        } catch (error) {
            console.error('Error en restablecerUsuPass:', error);
            res.status(500).json({
                success: false,
                message: 'Error al restablecer credenciales',
                error: error.message
            });
        }
    }
};

module.exports = usuarios;