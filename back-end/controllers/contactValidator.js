/**
 * Valida un correo electrónico
 * @param {string} email - Correo a validar
 * @returns {boolean}
 */
const validateEmail = (email) => {
    if (!email) return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
};

/**
 * Valida un número de teléfono
 * @param {string} phone - Número a validar
 * @returns {boolean}
 */
const validatePhone = (phone) => {
    if (!phone) return false;
    // Validar que tenga al menos 7 dígitos
    return /^\d{7,}$/.test(phone.replace(/\D/g, ''));
};

module.exports = { validateEmail, validatePhone };