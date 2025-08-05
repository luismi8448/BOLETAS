const pool = require('../db/conexion');
const { validateEmail, validatePhone } = require('../validators/contactValidator');

const datosLaborales = {};

/**
 * Lista todos los datos laborales con información de usuario
 */
datosLaborales.listarDatosLaborales = async (req, res) => {
    try {
        const query = `
            SELECT 
                D.id_dlab,
                CONCAT(U.pr_nom, ' ', U.sg_nom, ' ', U.pr_ap, ' ', U.sg_ap) AS nom_completo,
                U.nro_ci,
                D.tipo_per,
                D.correo_inst,
                D.fono_interno,
                D.cargo,
                D.dep1,
                D.dep2,
                D.dep3
            FROM datos_laborales D
            JOIN usuario U ON U.id_usu = D.id_dlab
            ORDER BY U.pr_ap, U.sg_ap`;
        
        const { rows } = await pool.query(query);
        
        res.status(200).json({
            success: true,
            data: rows,
            count: rows.length
        });
    } catch (error) {
        console.error('Error al listar datos laborales:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener datos laborales',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Crea nuevos datos laborales para un usuario
 */
datosLaborales.adicionarDatosLaborales = async (req, res) => {
    const {
        id_dlab, // ID del usuario
        tipo_per,        
        correo_inst,
        fono_interno,
        cargo,
        dep1,
        dep2,
        dep3
    } = req.body;

    try {
        // Validaciones básicas
        if (!id_dlab || !tipo_per || !correo_inst || !cargo) {
            return res.status(400).json({
                success: false,
                message: 'Datos incompletos'
            });
        }

        if (!validateEmail(correo_inst)) {
            return res.status(400).json({
                success: false,
                message: 'Correo institucional no válido'
            });
        }

        if (fono_interno && !validatePhone(fono_interno)) {
            return res.status(400).json({
                success: false,
                message: 'Teléfono interno no válido'
            });
        }

        const query = `
            INSERT INTO datos_laborales (
                id_dlab,
                tipo_per,
                correo_inst,
                fono_interno,
                cargo,
                dep1,
                dep2,
                dep3
            ) VALUES ($1, UPPER($2), LOWER($3), $4, $5, $6, $7, $8)
            RETURNING id_dlab`;
        
        const values = [
            id_dlab,
            tipo_per,
            correo_inst,
            fono_interno || null,
            cargo,
            dep1 || null,
            dep2 || null,
            dep3 || null
        ];

        const { rows } = await pool.query(query, values);

        res.status(201).json({
            success: true,
            message: 'Datos laborales creados exitosamente',
            data: { id_dlab: rows[0].id_dlab }
        });
    } catch (error) {
        console.error('Error al crear datos laborales:', error);
        
        if (error.code === '23505') { // Violación de unique constraint
            return res.status(409).json({
                success: false,
                message: 'Ya existen datos laborales para este usuario'
            });
        }

        if (error.code === '23503') { // Violación de foreign key
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error al crear datos laborales'
        });
    }
};

/**
 * Actualiza datos laborales de un usuario
 */
datosLaborales.editarDatosLaborales = async (req, res) => {
    const { id_usu } = req.params;
    const {
        tipo_per,        
        correo_inst,
        fono_interno,
        cargo,
        dep1,
        dep2,
        dep3
    } = req.body;

    try {
        // Validaciones
        if (!validateEmail(correo_inst)) {
            return res.status(400).json({
                success: false,
                message: 'Correo institucional no válido'
            });
        }

        if (fono_interno && !validatePhone(fono_interno)) {
            return res.status(400).json({
                success: false,
                message: 'Teléfono interno no válido'
            });
        }

        const query = `
            UPDATE datos_laborales 
            SET 
                tipo_per = UPPER($1),
                correo_inst = LOWER($2),
                fono_interno = $3,
                cargo = $4,
                dep1 = $5,
                dep2 = $6,
                dep3 = $7
            WHERE id_dlab = $8
            RETURNING id_dlab`;
        
        const values = [
            tipo_per,
            correo_inst,
            fono_interno || null,
            cargo,
            dep1 || null,
            dep2 || null,
            dep3 || null,
            id_usu
        ];

        const { rowCount, rows } = await pool.query(query, values);

        if (rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Datos laborales no encontrados para este usuario'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Datos laborales actualizados exitosamente',
            data: { id_dlab: rows[0].id_dlab }
        });
    } catch (error) {
        console.error('Error al actualizar datos laborales:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar datos laborales'
        });
    }
};

module.exports = datosLaborales;