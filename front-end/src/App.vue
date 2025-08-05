<template>
  <v-app id="app">
    <!-- Componente de transición para animaciones entre rutas -->
    <transition name="fade" mode="out-in">
      <!-- Componente para manejar errores globales -->
      <error-boundary>
        <router-view />
      </error-boundary>
    </transition>

    <!-- Componente global de notificaciones -->
    <global-notification />
  </v-app>
</template>

<script>
import ErrorBoundary from '@/components/ErrorBoundary'
import GlobalNotification from '@/components/GlobalNotification'

export default {
  name: 'App',
  components: {
    ErrorBoundary,
    GlobalNotification
  },
  created() {
    // Configuración inicial de la aplicación
    this.initializeApp()
  },
  methods: {
    initializeApp() {
      // Aquí puedes agregar inicializaciones globales como:
      // - Verificar autenticación
      // - Cargar configuraciones
      // - Inicializar servicios
      
      // Ejemplo: Verificar tema preferido del usuario
      const darkMode = localStorage.getItem('darkMode') === 'true'
      this.$vuetify.theme.dark = darkMode
    }
  }
}
</script>

<style>
/* Transición suave entre rutas */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}

/* Estilos globales */
#app {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  min-height: 100vh;
}

/* Estilos para scrollbar (opcional) */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style>