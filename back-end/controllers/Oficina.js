const pool = require('../db/conexion');

const oficina = {
  /**
   * Lista todas las oficinas activas
   * @param {Object} req - Objeto de solicitud HTTP
   * @param {Object} res - Objeto de respuesta HTTP
   */
  listarOficinas: async (req, res) => {
    try {
      const query = `
        SELECT 
          id_oficina,
          nombre_oficina,
          descripcion,
          TO_CHAR(fecha_creacion, 'DD-MM-YYYY HH24:MI') AS fecha_creacion,
          estado
        FROM oficina
        WHERE estado = true
        ORDER BY nombre_oficina ASC
        LIMIT 1000`;
      
      const { rows } = await pool.query(query);

      res.status(200).json({
        success: true,
        data: rows,
        count: rows.length
      });
    } catch (error) {
      console.error('Error al listar oficinas:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener el listado de oficinas',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Crea una nueva oficina
   */
  crearOficina: async (req, res) => {
    const { nombre_oficina, descripcion } = req.body;

    try {
      // Validación básica
      if (!nombre_oficina || nombre_oficina.trim().length < 3) {
        return res.status(400).json({
          success: false,
          message: 'El nombre de la oficina es requerido y debe tener al menos 3 caracteres'
        });
      }

      const query = `
        INSERT INTO oficina (nombre_oficina, descripcion)
        VALUES ($1, $2)
        RETURNING id_oficina, nombre_oficina`;
      
      const { rows } = await pool.query(query, [
        nombre_oficina.trim(),
        descripcion?.trim() || null
      ]);

      res.status(201).json({
        success: true,
        message: 'Oficina creada exitosamente',
        data: rows[0]
      });
    } catch (error) {
      console.error('Error al crear oficina:', error);
      
      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Ya existe una oficina con ese nombre'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al crear la oficina'
      });
    }
  },

  /**
   * Actualiza una oficina existente
   */
  actualizarOficina: async (req, res) => {
    const { id } = req.params;
    const { nombre_oficina, descripcion, estado } = req.body;

    try {
      // Validación básica
      if (!nombre_oficina || nombre_oficina.trim().length < 3) {
        return res.status(400).json({
          success: false,
          message: 'El nombre de la oficina es requerido y debe tener al menos 3 caracteres'
        });
      }

      const query = `
        UPDATE oficina
        SET 
          nombre_oficina = $1,
          descripcion = $2,
          estado = $3
        WHERE id_oficina = $4
        RETURNING id_oficina, nombre_oficina`;
      
      const { rowCount, rows } = await pool.query(query, [
        nombre_oficina.trim(),
        descripcion?.trim() || null,
        estado !== false, // Default a true si no se especifica
        id
      ]);

      if (rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Oficina no encontrada'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Oficina actualizada exitosamente',
        data: rows[0]
      });
    } catch (error) {
      console.error('Error al actualizar oficina:', error);
      
      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Ya existe una oficina con ese nombre'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al actualizar la oficina'
      });
    }
  },

  /**
   * Obtiene los detalles de una oficina específica
   */
  obtenerOficina: async (req, res) => {
    const { id } = req.params;

    try {
      const query = `
        SELECT 
          id_oficina,
          nombre_oficina,
          descripcion,
          TO_CHAR(fecha_creacion, 'DD-MM-YYYY HH24:MI') AS fecha_creacion,
          estado
        FROM oficina
        WHERE id_oficina = $1`;
      
      const { rows } = await pool.query(query, [id]);

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Oficina no encontrada'
        });
      }

      res.status(200).json({
        success: true,
        data: rows[0]
      });
    } catch (error) {
      console.error('Error al obtener oficina:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener los datos de la oficina'
      });
    }
  }
};

module.exports = oficina;