const sql = require('mssql');
const pool = require('../db/conexion');
const sqlConfig = require('../db/conexionSQLServer');
const moment = require('moment');
moment.locale('es');

const marcacion = {};

// Constantes para configuración
const WORKDAY_START = moment('08:00:00', 'HH:mm:ss');
const WORKDAY_LATE_START = moment('08:10:00', 'HH:mm:ss');
const WORKDAY_END = moment('17:00:00', 'HH:mm:ss');
const VERIFICATION_TYPES = {
    1: 'HUELLA',
    15: 'ROSTRO',
    25: 'PALMA'
};

/**
 * Obtiene el USERID del sistema biométrico basado en el número de CI
 * @param {string} ciNumber - Número de cédula de identidad
 * @returns {Promise<string>} - USERID del sistema biométrico
 */
const getBiometricUserId = async (ciNumber) => {
    try {
        await sql.connect(sqlConfig);
        const result = await sql.query`SELECT USERID FROM USERINFO WHERE BADGENUMBER = ${ciNumber}`;
        return result.recordset[0]?.USERID;
    } catch (error) {
        console.error('Error al conectar con SQL Server:', error);
        throw new Error('Error al obtener USERID biométrico');
    }
};

/**
 * Procesa las marcaciones para calcular tardanzas y tipos de marcación
 * @param {Array} records - Registros de marcaciones
 * @returns {Object} - Datos procesados con total de tardanza
 */
const processTimeRecords = (records) => {
    let totalTardanzaMinutes = 0;
    const processedRecords = records.map(record => {
        const checkTime = moment(record.CHECKTIME).utc();
        const formattedTime = checkTime.format('HH:mm:ss a');
        const recordDate = checkTime.format('ddd DD [de] MMM [de] YYYY');
        
        let marcacionType = 'SALIDA';
        let tardanza = '00:00:00';
        let isLate = false;

        // Determinar tipo de marcación y tardanzas
        if (checkTime.isBetween(
            moment('05:00:00', 'HH:mm:ss'), 
            moment('09:00:00', 'HH:mm:ss')
        )) {
            marcacionType = 'INGRESO';
            
            // Calcular tardanza si llega después del horario permitido
            if (checkTime.isAfter(WORKDAY_LATE_START)) {
                const lateMinutes = checkTime.diff(WORKDAY_LATE_START, 'minutes');
                tardanza = `00:${String(lateMinutes).padStart(2, '0')}:00`;
                totalTardanzaMinutes += lateMinutes;
                isLate = true;
            }
        }

        return {
            ...record,
            fecha: recordDate,
            hora: formattedTime,
            marcacion: marcacionType,
            tardanza,
            rojo: isLate,
            verificacion: VERIFICATION_TYPES[record.VERIFYCODE] || 'DESCONOCIDO'
        };
    });

    // Calcular el total de tardanza en formato HH:mm
    const totalHours = Math.floor(totalTardanzaMinutes / 60);
    const totalMinutes = totalTardanzaMinutes % 60;
    const totalTardanza = `${String(totalHours).padStart(2, '0')}:${String(totalMinutes).padStart(2, '0')}`;

    return {
        records: processedRecords,
        totalTardanza
    };
};

/**
 * Lista las marcaciones de un usuario en un rango de fechas
 */
marcacion.listarMarcacion = async (req, res) => {
    const { id_usu, fechaInicio, fechaFinal } = req.body;

    try {
        // Validar parámetros
        if (!id_usu || !fechaInicio || !fechaFinal) {
            return res.status(400).json({
                success: false,
                message: 'Parámetros incompletos'
            });
        }

        // Obtener número de CI del usuario
        const ciResult = await pool.query(
            'SELECT nro_ci FROM usuario WHERE id_usu = $1', 
            [id_usu]
        );
        
        if (ciResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        const ciNumber = ciResult.rows[0].nro_ci;

        // Obtener USERID del sistema biométrico
        const userId = await getBiometricUserId(ciNumber);
        if (!userId) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado en sistema biométrico'
            });
        }

        // Ajustar fecha final (+1 día)
        const fechaFinalAjustada = moment(fechaFinal).add(1, 'days').format('YYYY-MM-DD');

        // Obtener marcaciones del sistema biométrico
        await sql.connect(sqlConfig);
        const marcacionesResult = await sql.query`
            SELECT USERID, CHECKTIME, VERIFYCODE 
            FROM CHECKINOUT 
            WHERE USERID = ${userId} 
              AND CHECKTIME BETWEEN ${fechaInicio} AND ${fechaFinalAjustada}
            ORDER BY CHECKTIME DESC`;

        // Procesar los resultados
        const { records, totalTardanza } = processTimeRecords(marcacionesResult.recordset);

        // Agregar total al primer registro
        if (records.length > 0) {
            records[0].Total = totalTardanza;
        }

        res.status(200).json({
            success: true,
            data: records
        });
    } catch (error) {
        console.error('Error en listarMarcacion:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener marcaciones',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    } finally {
        // Cerrar conexión SQL Server
        try {
            await sql.close();
        } catch (err) {
            console.error('Error al cerrar conexión SQL Server:', err);
        }
    }
};

module.exports = marcacion;