const pool = require('../db/conexion');

const permisos = {};

// Adicionar permisos
permisos.adicionarPermisos = async (req, res) => {
    try {
        const {
            comunicados,
            comunicados_adm,
            biometrico,
            biometrico_adm,
            boletas,
            boletas_habilitar,
            boletas_autorizar,
            usuarios_adm,
            usuarios_permisos,
        } = req.body;

        if (!comunicados || !biometrico || !boletas) {
            return res.status(400).json({ message: "Faltan campos obligatorios." });
        }

        await pool.query(
            `INSERT INTO permisos (
                comunicados, comunicados_adm, biometrico, biometrico_adm,
                boletas, boletas_habilitar, boletas_autorizar,
                usuarios_adm, usuarios_permisos
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
                comunicados, comunicados_adm, biometrico, biometrico_adm,
                boletas, boletas_habilitar, boletas_autorizar,
                usuarios_adm, usuarios_permisos
            ]
        );

        res.status(201).json({ message: "Permisos creados correctamente." });
    } catch (error) {
        console.error("Error en adicionarPermisos:", error);
        res.status(500).json({ message: "Error al crear permisos." });
    }
};

// Obtener permisos de un usuario
permisos.enviarPermisos = async (req, res) => {
    try {
        const { id_permisos } = req.body;

        if (!id_permisos) {
            return res.status(400).json({ message: "Se requiere id_permisos." });
        }

        const result = await pool.query(
            "SELECT * FROM permisos WHERE id_permisos = $1",
            [id_permisos]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Permisos no encontrados." });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error("Error en enviarPermisos:", error);
        res.status(500).json({ message: "Error al obtener permisos." });
    }
};

// Listar todos los permisos
permisos.listarPermisos = async (req, res) => {
    try {
        const query = `
            SELECT 
                P.id_permisos, 
                U.nombre || ' ' || U.pr_ap || ' ' || U.sg_ap AS nom_completo,
                U.nro_ci || ' ' || U.ext AS nro_ci,
                P.comunicados, P.comunicados_adm, 
                P.biometrico, P.biometrico_adm, 
                P.boletas, P.boletas_habilitar, P.boletas_autorizar, 
                P.usuarios_adm, P.usuarios_permisos
            FROM permisos P
            INNER JOIN usuario U ON P.id_permisos = U.id_usu
        `;

        const result = await pool.query(query);
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error en listarPermisos:", error);
        res.status(500).json({ message: "Error al listar permisos." });
    }
};

// Editar permisos
permisos.editarPermisos = async (req, res) => {
    try {
        const { id_permisos } = req.params;
        const {
            comunicados,
            comunicados_adm,
            biometrico,
            biometrico_adm,
            boletas,
            boletas_habilitar,
            boletas_autorizar,
            usuarios_adm,
            usuarios_permisos,
        } = req.body;

        if (!id_permisos) {
            return res.status(400).json({ message: "Se requiere id_permisos." });
        }

        await pool.query(
            `UPDATE permisos SET 
                comunicados = $1, comunicados_adm = $2,
                biometrico = $3, biometrico_adm = $4,
                boletas = $5, boletas_habilitar = $6, boletas_autorizar = $7,
                usuarios_adm = $8, usuarios_permisos = $9
            WHERE id_permisos = $10`,
            [
                comunicados, comunicados_adm,
                biometrico, biometrico_adm,
                boletas, boletas_habilitar, boletas_autorizar,
                usuarios_adm, usuarios_permisos,
                id_permisos
            ]
        );

        res.status(200).json({ message: "Permisos actualizados correctamente." });
    } catch (error) {
        console.error("Error en editarPermisos:", error);
        res.status(500).json({ message: "Error al actualizar permisos." });
    }
};

module.exports = permisos;