import Vue from 'vue';
import Vuetify from 'vuetify/lib/framework';
import es from 'vuetify/es5/locale/es';

Vue.use(Vuetify);

// Configuración de temas centralizada
const themeConfig = {
  light: {
    primary: '#2196F3',      // Azul
    secondary: '#607D8B',    // Gris azulado
    accent: '#E91E63',       // Rosa
    success: '#4CAF50',      // Verde
    warning: '#FF9800',      // Naranja
    error: '#F44336',        // Rojo
    info: '#2196F3'          // Azul (igual que primary)
  },
  dark: {
    primary: '#1976D2',      // Azul más oscuro
    secondary: '#424242',    // Gris oscuro
    accent: '#82B1FF',       // Azul claro
    error: '#FF5252',        // Rojo claro
    info: '#2196F3',         // Azul
    success: '#4CAF50',      // Verde
    warning: '#FFC107'       // Amarillo
  }
};

// Configuración de internacionalización
const i18nConfig = {
  locales: { es },
  current: 'es'
};

// Configuración global de Vuetify
export default new Vuetify({
  theme: {
    options: {
      customProperties: true,  // Permite usar variables CSS de los colores
      minifyTheme: process.env.NODE_ENV === 'production' // Minifica en producción
    },
    themes: themeConfig,
    dark: false // Tema claro por defecto
  },
  lang: i18nConfig,
  defaults: {
    global: {
      ripple: true // Efecto de onda en los componentes
    },
    VBtn: {
      elevation: 2, // Sombra por defecto para botones
      depressed: false
    },
    VTextField: {
      outlined: true, // Estilo outline por defecto
      dense: true     // Más compacto
    }
  }
});