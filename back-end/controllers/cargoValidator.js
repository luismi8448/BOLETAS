/**
 * Valida los datos de un cargo
 * @param {Object} data - Datos del cargo { nombre_cargo, id_cargo? }
 * @returns {Object} - { valid: boolean, errors?: Array }
 */
const validateCargoData = (data) => {
    const errors = [];
    
    // Validar nombre_cargo
    if (!data.nombre_cargo || typeof data.nombre_cargo !== 'string') {
        errors.push('El nombre del cargo es requerido y debe ser texto');
    } else if (data.nombre_cargo.length < 3) {
        errors.push('El nombre del cargo debe tener al menos 3 caracteres');
    } else if (data.nombre_cargo.length > 100) {
        errors.push('El nombre del cargo no puede exceder los 100 caracteres');
    }
    
    // Validar id_cargo si está presente (para actualización)
    if (data.id_cargo !== undefined) {
        if (isNaN(Number(data.id_cargo))) {
            errors.push('El ID del cargo debe ser numérico');
        }
    }
    
    return {
        valid: errors.length === 0,
        errors: errors.length > 0 ? errors : undefined
    };
};

module.exports = { validateCargoData };