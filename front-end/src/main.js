import Vue from 'vue'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import axios from 'axios'
import md5 from 'js-md5'
import './plugins' // Importación de plugins adicionales
import './registerServiceWorker' // Para PWA

// Configuración de Axios
const configureAxios = () => {
  // Configuración base de Axios
  axios.defaults.baseURL = process.env.VUE_APP_API_URL || 'http://192.168.1.11:4001'
  
  // Interceptores de solicitud
  axios.interceptors.request.use(config => {
    // Puedes añadir headers globales aquí (como tokens de autenticación)
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  }, error => {
    return Promise.reject(error)
  })

  // Interceptores de respuesta
  axios.interceptors.response.use(response => {
    return response
  }, error => {
    // Manejo global de errores HTTP
    if (error.response && error.response.status === 401) {
      // Redirigir a login si no está autorizado
      router.push('/login')
    }
    return Promise.reject(error)
  })
}

// Configuración global de Vue
const configureVue = () => {
  Vue.config.productionTip = false
  
  // Plugins globales
  Vue.prototype.$md5 = md5
  Vue.prototype.$axios = axios
  
  // Filtros globales (ejemplo)
  Vue.filter('formatDate', value => {
    if (!value) return ''
    return new Date(value).toLocaleDateString()
  })
}

// Inicialización de la aplicación
const initializeApp = () => {
  configureAxios()
  configureVue()

  new Vue({
    router,
    vuetify,
    render: h => h(App),
    created() {
      // Inicializaciones que necesitan acceso a la instancia Vue
      this.$vuetify.theme.dark = localStorage.getItem('darkMode') === 'true'
    }
  }).$mount('#app')
}

// Iniciar la aplicación
initializeApp()