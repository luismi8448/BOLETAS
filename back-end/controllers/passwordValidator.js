/**
 * Valida una contraseña y su confirmación
 * @param {string} password - Contraseña a validar
 * @param {string} confirmation - Confirmación de contraseña
 * @returns {Object} - { valid: boolean, errors?: Array }
 */
const validatePassword = (password, confirmation) => {
    const errors = [];
    
    // Validar presencia
    if (!password || !confirmation) {
        errors.push('La contraseña y su confirmación son requeridas');
        return { valid: false, errors };
    }
    
    // Validar coincidencia
    if (password !== confirmation) {
        errors.push('Las contraseñas no coinciden');
    }
    
    // Validar longitud mínima
    if (password.length < 8) {
        errors.push('La contraseña debe tener al menos 8 caracteres');
    }
    
    // Validar complejidad
    if (!/[A-Z]/.test(password)) {
        errors.push('La contraseña debe contener al menos una mayúscula');
    }
    if (!/[a-z]/.test(password)) {
        errors.push('La contraseña debe contener al menos una minúscula');
    }
    if (!/[0-9]/.test(password)) {
        errors.push('La contraseña debe contener al menos un número');
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
        errors.push('La contraseña debe contener al menos un carácter especial');
    }
    
    return {
        valid: errors.length === 0,
        errors: errors.length > 0 ? errors : undefined
    };
};

module.exports = { validatePassword };