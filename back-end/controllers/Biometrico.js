const pool = require('../db/conexion');
const bio = {};

// Constantes para departamentos
const DEPARTMENTS = {
    DAF: 'DEPARTAMENTO ADMINISTRATIVO FINANCIERO',
    TECNICA: 'DEPARTAMENTO TÉCNICO',
    SOCIAL: 'DEPARTAMENTO SOCIAL',
    LEGAL: 'UNIDAD DE ASESORÍA LEGAL',
    AUDITORIA: 'UNIDAD DE AUDITORÍA INTERNA',
    DIRECCION: 'DIRECCIÓN EJECUTIVA',
    RRHH: ['RESPONSABLE DE RECURSOS HUMANOS', 'TÉCNICO RECURSOS HUMANOS'],
    SISTEMAS: ['PROFESIONAL DE DESARROLLO DE SISTEMAS INFORMATICOS', 'ENCARGADO DE SISTEMAS']
};

/**
 * Helper function para consultas biométricas
 */
const getBiometricData = async (query, params) => {
    try {
        const { rows } = await pool.query(query, params);
        return rows;
    } catch (error) {
        console.error("Error en consulta biométrica:", error);
        throw error;
    }
};

/**
 * Listar datos biométricos por CI
 */
bio.listarBiometrico = async (req, res) => {
    try {
        const { nro_ci } = req.body;
        const query = `
            SELECT 
                nro_ci, nom_completo,  
                to_char(fecha, 'DD-MM-YYYY') as fecha, 
                horario, hora_ent, hora_sal, 
                marc_ent, marc_sal, 
                CAST(tardanza AS varchar) as tardanza, 
                documentos, otros1, otros2  
            FROM biometrico 
            WHERE nro_ci = $1`;
        
        const data = await getBiometricData(query, [nro_ci]);
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener datos biométricos" });
    }
};

/**
 * Buscar datos biométricos por rango de fechas
 */
bio.buscarBiometrico = async (req, res) => {
    try {
        const { nroCI, fechaInicio, fechaFinal } = req.body;
        const query = `
            SELECT 
                nro_ci, nom_completo,  
                to_char(fecha, 'DD-MM-YYYY') as fecha, 
                horario, hora_ent, hora_sal, 
                marc_ent, marc_sal, 
                CAST(tardanza AS varchar) as tardanza, 
                documentos, otros1, otros2 
            FROM biometrico  
            WHERE fecha BETWEEN $1 AND $2 
              AND nro_ci = $3 
            ORDER BY fecha ASC`;
        
        const data = await getBiometricData(query, [fechaInicio, fechaFinal, nroCI]);
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: "Error en búsqueda biométrica" });
    }
};

/**
 * Verificar si usuario pertenece a un departamento
 */
const verifyDepartment = async (id_usu, department) => {
    const query = `
        SELECT count(*) as cantidad 
        FROM usuario 
        WHERE id_usu = $1 
          AND nivel_cargo = 'JEFE' 
          AND oficina = $2`;
    
    const { rows } = await pool.query(query, [id_usu, department]);
    return rows[0].cantidad > 0;
};

/**
 * Listar personal por departamento
 */
const listDepartmentStaff = async (department, res) => {
    try {
        let query = `
            SELECT id_usu, nro_ci, 
                   concat(nombre,' ',pr_ap,' ',sg_ap) as nom_completo 
            FROM usuario 
            WHERE estado = true`;
        
        if (department !== 'DIRECCION') {
            query += ` AND oficina = $1`;
            const { rows } = await pool.query(query, [DEPARTMENTS[department]]);
            res.status(200).json(rows);
        } else {
            query += ` AND NOT cargo = 'DIRECTOR EJECUTIVO'`;
            const { rows } = await pool.query(query);
            res.status(200).json(rows);
        }
    } catch (error) {
        res.status(500).json({ error: `Error al listar personal de ${department}` });
    }
};

// Funciones específicas por departamento (generadas dinámicamente)
Object.keys(DEPARTMENTS).forEach(dept => {
    bio[`verificar${dept}`] = async (req, res) => {
        try {
            const { id_usu } = req.body;
            const isMember = await verifyDepartment(id_usu, DEPARTMENTS[dept]);
            res.status(200).json({ isMember });
        } catch (error) {
            res.status(500).json({ error: `Error al verificar ${dept}` });
        }
    };

    bio[`listarPersonalDe${dept}`] = async (req, res) => {
        await listDepartmentStaff(dept, res);
    };
});

module.exports = bio;