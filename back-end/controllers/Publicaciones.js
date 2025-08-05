const pool = require('../db/conexion');
const moment = require('moment');
moment.locale('es');

const publicaciones = {};

// Obtener el último ID de publicación
publicaciones.UltimoIdPublicacion = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT MAX(id_publicacion) as ult_id_pub FROM publicacion"
        );
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Error en UltimoIdPublicacion:', error);
        res.status(500).json({
            message: 'Error al obtener el último ID de publicación',
            error: error.message
        });
    }
};

// Adicionar nueva publicación
publicaciones.adicionarPublicaciones = async (req, res) => {
    try {
        const { tipo_doc, descripcion, destino } = req.body;
        const fecha_hora_actual = moment().format("YYYY-MM-DD HH:mm:ss");
        const estado = true;

        // Insertar la publicación
        await pool.query(
            `INSERT INTO publicacion
             (fecha_pub, tipo_doc, descripcion, destino, estado)
             VALUES($1, $2, UPPER($3), $4, $5) RETURNING id_publicacion`,
            [fecha_hora_actual, tipo_doc, descripcion, destino, estado]
        );

        // Obtener el ID de la publicación recién insertada
        const result = await pool.query(
            "SELECT MAX(id_publicacion) as ult_id_pub FROM publicacion"
        );
        const ultimoId = result.rows[0].ult_id_pub;

        // Obtener personal activo
        const personal = await pool.query(
            "SELECT id_usu FROM usuario WHERE estado = true"
        );

        // Registrar la publicación para cada usuario
        const lectura = false;
        const values = personal.rows.map(user => 
            `(${ultimoId}, ${user.id_usu}, ${lectura})`
        ).join(',');

        if (values.length > 0) {
            await pool.query(
                `INSERT INTO publicacion_usu
                 (id_publicacion, id_usu, lectura)
                 VALUES ${values}`
            );
        }

        res.status(201).json({
            message: 'Publicación creada exitosamente',
            id_publicacion: ultimoId
        });
    } catch (error) {
        console.error('Error en adicionarPublicaciones:', error);
        res.status(500).json({
            message: 'Error al crear la publicación',
            error: error.message
        });
    }
};

// Listar notificaciones de publicaciones
publicaciones.listarNotDePublicaciones = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT 
                TO_CHAR(fecha_pub, 'DD-MM-YYYY') as fecha_publicacion, 
                * 
             FROM publicacion`
        );
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Error en listarNotDePublicaciones:', error);
        res.status(500).json({
            message: 'Error al listar notificaciones',
            error: error.message
        });
    }
};

// Eliminar publicación (marcar como inactiva)
publicaciones.eliminarPublicacion = async (req, res) => {
    try {
        const { id_publicacion } = req.body;
        
        await pool.query(
            "UPDATE publicacion SET estado = false WHERE id_publicacion = $1",
            [id_publicacion]
        );
        
        res.status(200).json({
            message: 'Publicación eliminada exitosamente',
            id_publicacion
        });
    } catch (error) {
        console.error('Error en eliminarPublicacion:', error);
        res.status(500).json({
            message: 'Error al eliminar la publicación',
            error: error.message
        });
    }
};

// Listar publicaciones del usuario final
publicaciones.listarMisPublicaciones = async (req, res) => {
    try {
        const { id_usu, fecha_inicio, fecha_final } = req.body;
        const fecha_final_aux = moment(fecha_final).add(1, 'days').format("YYYY-MM-DD");

        const result = await pool.query(
            `SELECT P.*, PU.*
             FROM publicacion P
             JOIN publicacion_usu PU ON P.id_publicacion = PU.id_publicacion
             WHERE PU.id_usu = $1 
               AND P.fecha_pub >= $2 
               AND P.fecha_pub <= $3
               AND P.estado = true
             ORDER BY P.id_publicacion DESC`,
            [id_usu, fecha_inicio, fecha_final_aux]
        );

        const publicaciones = result.rows.map(pub => ({
            ...pub,
            fecha_puplicacion: moment(pub.fecha_pub).format("DD-MM-YYYY"),
            nombrePdf: `${pub.id_publicacion}_${pub.tipo_doc}.pdf`
        }));

        res.status(200).json(publicaciones);
    } catch (error) {
        console.error('Error en listarMisPublicaciones:', error);
        res.status(500).json({
            message: 'Error al listar publicaciones del usuario',
            error: error.message
        });
    }
};

// Marcar publicación como leída
publicaciones.modificarLectura = async (req, res) => {
    try {
        const { id_pub_usu } = req.body;
        
        await pool.query(
            "UPDATE publicacion_usu SET lectura = true WHERE id_publicacion_usu = $1",
            [id_pub_usu]
        );
        
        res.status(200).json({
            message: 'Publicación marcada como leída',
            id_pub_usu
        });
    } catch (error) {
        console.error('Error en modificarLectura:', error);
        res.status(500).json({
            message: 'Error al marcar la publicación como leída',
            error: error.message
        });
    }
};

// Listar todas las publicaciones
publicaciones.listarPublicaciones = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM publicacion
             WHERE estado = true
             ORDER BY id_publicacion DESC`
        );

        const publicaciones = result.rows.map(pub => ({
            ...pub,
            fecha_pub: moment(pub.fecha_pub).format("DD-MM-YYYY"),
            nombrePdf: `${pub.id_publicacion}_${pub.tipo_doc}.pdf`
        }));

        res.status(200).json(publicaciones);
    } catch (error) {
        console.error('Error en listarPublicaciones:', error);
        res.status(500).json({
            message: 'Error al listar publicaciones',
            error: error.message
        });
    }
};

module.exports = publicaciones;