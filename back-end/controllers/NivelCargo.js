const pool = require('../db/conexion');

const nivelCargo = {
  /**
   * Lista todos los niveles de cargo disponibles
   * @param {Object} req - Objeto de solicitud HTTP
   * @param {Object} res - Objeto de respuesta HTTP
   */
  listarNivelCargo: async (req, res) => {
    try {
      const query = `
        SELECT 
          id_nivel_cargo,
          nombre_nivel_cargo,
          descripcion,
          TO_CHAR(fecha_creacion, 'DD-MM-YYYY HH24:MI') AS fecha_creacion_formateada,
          estado
        FROM nivel_cargo
        WHERE estado = true
        ORDER BY nombre_nivel_cargo ASC`;
      
      const { rows } = await pool.query(query);

      res.status(200).json({
        success: true,
        data: rows,
        count: rows.length
      });
    } catch (error) {
      console.error('Error al listar niveles de cargo:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener los niveles de cargo',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Crea un nuevo nivel de cargo
   */
  crearNivelCargo: async (req, res) => {
    const { nombre_nivel_cargo, descripcion } = req.body;

    try {
      // Validación básica
      if (!nombre_nivel_cargo) {
        return res.status(400).json({
          success: false,
          message: 'El nombre del nivel de cargo es requerido'
        });
      }

      const query = `
        INSERT INTO nivel_cargo (nombre_nivel_cargo, descripcion)
        VALUES ($1, $2)
        RETURNING id_nivel_cargo, nombre_nivel_cargo`;
      
      const { rows } = await pool.query(query, [
        nombre_nivel_cargo.trim(),
        descripcion?.trim() || null
      ]);

      res.status(201).json({
        success: true,
        message: 'Nivel de cargo creado exitosamente',
        data: rows[0]
      });
    } catch (error) {
      console.error('Error al crear nivel de cargo:', error);
      
      // Manejar error de duplicados
      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Ya existe un nivel de cargo con ese nombre'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al crear el nivel de cargo'
      });
    }
  },

  /**
   * Actualiza un nivel de cargo existente
   */
  actualizarNivelCargo: async (req, res) => {
    const { id } = req.params;
    const { nombre_nivel_cargo, descripcion, estado } = req.body;

    try {
      // Validación básica
      if (!nombre_nivel_cargo) {
        return res.status(400).json({
          success: false,
          message: 'El nombre del nivel de cargo es requerido'
        });
      }

      const query = `
        UPDATE nivel_cargo
        SET 
          nombre_nivel_cargo = $1,
          descripcion = $2,
          estado = $3
        WHERE id_nivel_cargo = $4
        RETURNING id_nivel_cargo, nombre_nivel_cargo`;
      
      const { rowCount, rows } = await pool.query(query, [
        nombre_nivel_cargo.trim(),
        descripcion?.trim() || null,
        estado !== false, // Default a true si no se especifica
        id
      ]);

      if (rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Nivel de cargo no encontrado'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Nivel de cargo actualizado exitosamente',
        data: rows[0]
      });
    } catch (error) {
      console.error('Error al actualizar nivel de cargo:', error);
      
      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Ya existe un nivel de cargo con ese nombre'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al actualizar el nivel de cargo'
      });
    }
  }
};

module.exports = nivelCargo;