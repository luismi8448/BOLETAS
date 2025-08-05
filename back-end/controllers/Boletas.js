const pool = require('../db/conexion');
const moment = require('moment');
moment.locale('es');

const boletas = {};

// --- Helper Functions ---
const formatTime = (time) => time ? moment(time).format("HH:mm:ss") : "-- : -- : --";

const getSupervisorChain = async (userId) => {
    const supervisors = { ids: [], nombres: [], cargos: [] };
    let currentId = userId;
    let foundDirector = false;
    
    for (let i = 1; i <= 4 && !foundDirector; i++) {
        try {
            const res = await pool.query(`
                SELECT u.id_inmediato_sup, c.nombre_cargo 
                FROM usuario u
                JOIN cargos c ON u.id_cargo = c.id_cargo
                WHERE u.id_usu = $1`, [currentId]);
            
            if (!res.rows[0]) break;
            
            currentId = res.rows[0].id_inmediato_sup;
            supervisors.ids.push(currentId);
            
            if (res.rows[0].nombre_cargo === "DIRECTOR EJECUTIVO") {
                foundDirector = true;
            }
        } catch (error) {
            console.error(`Error fetching supervisor ${i}:`, error);
            break;
        }
    }
    
    return supervisors;
};

// --- Controllers ---

// REPORTES: Listado de personal
boletas.reporteBoletas = async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT id_usu, concat(nombre, ' ', pr_ap, ' ', sg_ap) as nombre_completo, nro_ci, ext  
            FROM usuario
            WHERE estado = true 
            ORDER BY nombre_completo ASC`);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener el reporte" });
    }
};

// REPORTES: Boletas por persona
boletas.reporteBoletasPorPersona = async (req, res) => {
    const { id_usu, fecha_inicio, fecha_fin } = req.body;

    try {
        // Consulta para boletas oficiales
        const oficialesQuery = `
            SELECT 
                id_boleta, nro_boleta, tipo_boleta,
                fecha_salida, fecha_hora_salida, 
                fecha_hora_retorno, salida,
                destino_salida, justificacion
            FROM boleta
            WHERE id_usu = $1 
              AND fecha_salida BETWEEN $2 AND $3
              AND estado = true
              AND tipo_boleta = 'OFICIAL'
            ORDER BY id_boleta DESC`;

        const oficiales = (await pool.query(oficialesQuery, [id_usu, fecha_inicio, fecha_fin])).rows.map(b => ({
            ...b,
            fecha_salida: moment(b.fecha_salida).format("DD-MM-YYYY"),
            fecha_hora_salida: formatTime(b.fecha_hora_salida),
            fecha_hora_retorno: b.salida !== null ? b.salida : formatTime(b.fecha_hora_retorno)
        }));

        // Consulta para boletas particulares
        const particularesQuery = `
            SELECT 
                id_boleta, nro_boleta, tipo_boleta,
                fecha_salida, fecha_hora_salida, 
                fecha_hora_retorno, salida,
                destino_salida, justificacion,
                tiempo_salida_retorno
            FROM boleta
            WHERE id_usu = $1 
              AND fecha_salida BETWEEN $2 AND $3
              AND estado = true
              AND tipo_boleta = 'PARTICULAR'
            ORDER BY id_boleta DESC`;

        const particulares = (await pool.query(particularesQuery, [id_usu, fecha_inicio, fecha_fin])).rows.map(b => ({
            ...b,
            fecha_salida: moment(b.fecha_salida).format("DD-MM-YYYY"),
            fecha_hora_salida: formatTime(b.fecha_hora_salida),
            fecha_hora_retorno: b.salida !== null ? b.salida : formatTime(b.fecha_hora_retorno)
        }));

        // Total de tiempo
        const totalQuery = `
            SELECT CAST(sum(tiempo_salida_retorno) AS TEXT) as total     
            FROM boleta 
            WHERE id_usu = $1 AND tipo_boleta = 'PARTICULAR'`;
        
        const total = (await pool.query(totalQuery, [id_usu])).rows[0].total;

        res.json({ oficiales, particulares, totalTiempoSalidaRetorno: total });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al generar el reporte" });
    }
};

// ADICIONAR Boleta (común para ambos tipos)
boletas.adicionarBoleta = async (req, res) => {
    const { id_usu, tipo_boleta, fecha_salida, salida, destino_salida, justificacion } = req.body;
    
    try {
        const supervisors = await getSupervisorChain(id_usu);
        
        const query = `
            INSERT INTO boleta (
                gestion, id_usu, tipo_boleta, fecha_salida, 
                ${salida ? 'salida,' : ''}
                destino_salida, justificacion,
                id_inm_sup1, id_inm_sup2, id_inm_sup3, id_inm_sup4,
                estado, recepcion
            ) VALUES (
                $1, $2, $3, $4,
                ${salida ? '$5,' : ''}
                UPPER($${salida ? '6' : '5'}), UPPER($${salida ? '7' : '6'}),
                $${salida ? '8' : '7'}, $${salida ? '9' : '8'}, $${salida ? '10' : '9'}, $${salida ? '11' : '10'},
                true, false
            ) RETURNING id_boleta`;
        
        const values = [
            new Date().getFullYear(),
            id_usu,
            tipo_boleta,
            fecha_salida,
            ...(salida ? [salida] : []),
            destino_salida,
            justificacion,
            ...supervisors.ids.slice(0, 4)
        ];
        
        const result = await pool.query(query, values);
        res.json({ id: result.rows[0].id_boleta });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al crear la boleta" });
    }
};

// ... (continuar con el resto de los endpoints de manera similar)

module.exports = boletas;