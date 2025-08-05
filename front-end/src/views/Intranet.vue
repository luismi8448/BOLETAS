<template>
  <v-app id="intranet-app" :style="appStyle">
    <!-- Navigation Drawer -->
    <app-navigation-drawer 
      v-model="drawer" 
      :user="currentUser"
      :menu-items="filteredMenuItems"
    />

    <!-- App Bar -->
    <app-bar 
      :drawer.sync="drawer"
      :user="currentUser"
      @logout="handleLogout"
    />

    <!-- Main Content -->
    <v-main>
      <v-container fluid class="main-container">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
import AppNavigationDrawer from '@/components/layout/AppNavigationDrawer'
import AppBar from '@/components/layout/AppBar'
import { mapActions } from 'vuex'

export default {
  name: 'IntranetLayout',
  components: {
    AppNavigationDrawer,
    AppBar
  },
  data() {
    return {
      drawer: true,
      currentUser: {
        id: null,
        name: '',
        photo: false,
        officeId: null,
        isAdmin: false
      },
      allMenuItems: [
        {
          title: 'BIOMÉTRICO',
          icon: 'mdi-fingerprint',
          items: [
            { title: 'MIS MARCACIONES', to: '/misMarcaciones' }
          ],
          visible: user => user.id !== '1' && user.officeId !== '11'
        },
        {
          title: 'PUBLICACIONES',
          icon: 'mdi-file-document',
          items: [
            { title: 'ADMIN. PUBLICACIONES', to: '/PublicacionAdm', visible: user => user.id === '11' },
            { title: 'VER PUBLICACIONES', to: '/Publicacion' }
          ],
          visible: () => true
        },
        {
          title: 'BOLETAS',
          icon: 'mdi-card-account-details-star',
          items: [
            { title: 'SALIDA OFICIAL', to: '/SalidaOficial', visible: user => user.id !== '1' },
            { title: 'SALIDA PARTICULAR', to: '/SalidaParticular', visible: user => user.id !== '1' },
            { title: 'BANDEJA', to: '/Bandeja' },
            { title: 'RECEPCIÓN', to: '/RecepcionDeBoletas', visible: user => user.officeId === '9' || user.id === '11' },
            { title: 'REPORTES', to: '/ReportesDeBoletas', visible: user => user.officeId === '9' || user.id === '11' }
          ],
          visible: user => user.officeId !== '11'
        },
        {
          title: 'ORDEN DE PAGO',
          icon: 'mdi-account-cash',
          items: [
            { title: 'ORDEN DE PAGO', to: '/Orden_de_pagos' }
          ],
          visible: user => user.officeId === '11' || user.id === '11'
        },
        {
          title: 'REGISTRO',
          icon: 'mdi-card-account-details-star',
          items: [
            { title: 'BOLETAS', to: '/RegistroSalidaIngreso' },
            { title: 'VISITAS', to: '/Registro_de_visitas' }
          ],
          visible: user => user.officeId === '11' || user.id === '11'
        },
        {
          title: 'USUARIOS',
          icon: 'mdi-account-group',
          items: [
            { title: 'ADMIN. USUARIOS', to: '/Usuarios' },
            { title: 'ADMIN. CARGOS', to: '/Cargos' },
            { title: 'BITACORA', to: '/Bitacora' }
          ],
          visible: user => user.id === '11'
        }
      ]
    }
  },
  computed: {
    appStyle() {
      return {
        backgroundColor: '#eceff1'
      }
    },
    filteredMenuItems() {
      return this.allMenuItems.filter(item => 
        typeof item.visible === 'function' ? item.visible(this.currentUser) : item.visible
      )
    }
  },
  async created() {
    await this.initializeUser()
  },
  methods: {
    ...mapActions('auth', ['logout']),
    
    async initializeUser() {
      try {
        const response = await this.$axios.post('/DatosUsuarioLogueado', {
          id_usu: sessionStorage.getItem('id_usu')
        })
        
        const userData = response.data[0]
        
        this.currentUser = {
          id: sessionStorage.getItem('id_usu'),
          name: userData.usuario,
          photo: userData.foto,
          officeId: sessionStorage.getItem('id_oficina'),
          isAdmin: sessionStorage.getItem('id_usu') === '11'
        }
      } catch (error) {
        console.error('Error initializing user:', error)
        this.$router.push('/')
      }
    },
    
    async handleLogout() {
      try {
        await this.logout(this.currentUser.id)
        sessionStorage.clear()
        this.$router.push('/')
      } catch (error) {
        console.error('Logout error:', error)
      }
    }
  }
}
</script>

<style scoped>
#intranet-app {
  min-height: 100vh;
}

.main-container {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

@media (max-width: 960px) {
  .main-container {
    padding: 16px;
  }
}
</style>