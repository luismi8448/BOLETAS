const pool = require('../db/conexion');
const moment = require('moment');
moment.locale('es');

const visitas = {
    /**
     * Lista todas las visitas en un rango de fechas
     */
    listarVisitas: async (req, res) => {
        try {
            const { fecha_inicio, fecha_final } = req.body;
            const fecha_final_ = moment(fecha_final).add(1, "days").format("YYYY-MM-DD");

            const query = `
                SELECT * 
                FROM visitas 
                WHERE estado = true 
                AND fecha_hora_ingreso >= $1 
                AND fecha_hora_ingreso <= $2
                ORDER BY fecha_hora_ingreso DESC
            `;

            const result = await pool.query(query, [fecha_inicio, fecha_final_]);
            
            const visitasFormateadas = result.rows.map(visita => {
                const tieneSalida = visita.fecha_hora_salida !== null;
                
                return {
                    ...visita,
                    btn_fecha_hora_salida: !tieneSalida,
                    fecha_ingreso: moment(visita.fecha_hora_ingreso).format("DD-MM-YYYY"),
                    hora_ingreso: moment(visita.fecha_hora_ingreso).format("hh:mm:ss A"),
                    fecha_salida: tieneSalida ? moment(visita.fecha_hora_salida).format("DD-MM-YYYY") : null,
                    hora_salida: tieneSalida ? moment(visita.fecha_hora_salida).format("hh:mm:ss A") : null
                };
            });

            res.status(200).json(visitasFormateadas);
        } catch (error) {
            console.error('Error en listarVisitas:', error);
            res.status(500).json({
                success: false,
                message: 'Error al listar visitas',
                error: error.message
            });
        }
    },

    /**
     * Actualiza la fecha/hora de salida de una visita
     */
    actualizarFechaHoraSalida: async (req, res) => {
        try {
            const { id_visita } = req.body;
            const fechaHoraActual = moment().format("YYYY-MM-DD HH:mm:ss");

            await pool.query(
                `UPDATE visitas 
                 SET fecha_hora_salida = $1 
                 WHERE id_visita = $2`,
                [fechaHoraActual, id_visita]
            );

            res.status(200).json({
                success: true,
                message: 'Hora de salida actualizada correctamente'
            });
        } catch (error) {
            console.error('Error en actualizarFechaHoraSalida:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar hora de salida',
                error: error.message
            });
        }
    },

    /**
     * Registra una nueva visita
     */
    adicionarVisita: async (req, res) => {
        try {
            const {
                nombre_completo,
                nro_ci,
                ext,
                correo_per,
                nro_cel,
                entidad_origen,
                oficina_destino,
                motivo
            } = req.body;

            const fecha_hora_ingreso = moment().format("YYYY-MM-DD HH:mm:ss");
            const estado = true;

            const query = `
                INSERT INTO visitas (
                    nombre_completo, nro_ci, ext, correo_per, nro_cel,
                    fecha_hora_ingreso, entidad_origen, oficina_destino,
                    motivo, estado
                ) VALUES (
                    UPPER($1), $2, $3, LOWER($4), $5,
                    $6, UPPER($7), $8, UPPER($9), $10
                ) RETURNING id_visita
            `;

            const result = await pool.query(query, [
                nombre_completo, nro_ci, ext, correo_per, nro_cel,
                fecha_hora_ingreso, entidad_origen, oficina_destino,
                motivo, estado
            ]);

            res.status(201).json({
                success: true,
                message: 'Visita registrada correctamente',
                id_visita: result.rows[0].id_visita
            });
        } catch (error) {
            console.error('Error en adicionarVisita:', error);
            res.status(500).json({
                success: false,
                message: 'Error al registrar visita',
                error: error.message
            });
        }
    }
};

module.exports = visitas;