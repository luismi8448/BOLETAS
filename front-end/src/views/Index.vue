<template>
  <v-container fluid class="dashboard-container">
    <!-- Encabezado del dashboard -->
    <dashboard-header title="PRINCIPAL" subtitle="Dashboard" icon="mdi-home" />
    
    <!-- Diálogo de publicación -->
    <publication-dialog 
      v-model="dialogPublicacion" 
      :current-page="page" 
      @update:page="page = $event"
    />

    <!-- Tarjetas de módulos principales -->
    <v-row>
      <v-col 
        v-for="module in filteredModules" 
        :key="module.to" 
        cols="12" 
        sm="6" 
        md="4" 
        lg="3"
      >
        <module-card :module="module" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import DashboardHeader from '@/components/DashboardHeader'
import PublicationDialog from '@/components/PublicationDialog'
import ModuleCard from '@/components/ModuleCard'

export default {
  name: 'DashboardPage',
  components: {
    DashboardHeader,
    PublicationDialog,
    ModuleCard
  },
  data() {
    return {
      page: 1,
      dialogPublicacion: false,
      id_usu: null,
      id_oficina: null,
      allModules: [
        {
          title: 'CORREO INSTITUCIONAL',
          description: 'Interno',
          icon: 'mdi-email',
          color: 'accent',
          to: '/Correos_inst',
          visible: true
        },
        {
          title: 'NÚM. TELEFÓNICOS',
          description: 'Internos',
          icon: 'mdi-phone-dial',
          color: 'warning',
          to: '/TelefonosInternos',
          visible: true
        },
        {
          title: 'PÁGINAS DE INTERÉS',
          description: 'Internet',
          icon: 'mdi-web',
          color: 'primary',
          to: '/paginasDeInteres',
          visible: true
        },
        {
          title: 'ENCUESTAS',
          description: 'Su participación es importante',
          icon: 'mdi-chart-box-outline',
          color: 'red',
          to: '/Encuestas',
          visible: () => this.id_oficina !== '11'
        },
        {
          title: 'GRADOS POLICÍA',
          description: 'Oficiales | Sub Oficiales',
          icon: 'mdi-star-box-outline',
          color: 'success',
          to: '/GradosPolBol',
          visible: true
        },
        {
          title: 'FORMULARIO',
          description: 'Desvinculación y no adeudo',
          icon: 'mdi-format-list-checks',
          color: 'indigo',
          to: '/FormDesvinculacion',
          visible: () => this.id_oficina !== '1' && this.id_oficina !== '11'
        },
        {
          title: 'BOLETA',
          description: 'Salida | Ingreso',
          icon: 'mdi-card-account-details-star',
          color: 'blue-grey',
          to: '/RegistroSalidaIngreso',
          visible: () => this.id_oficina === '11' || this.id_usu === '11'
        },
        {
          title: 'VISITAS',
          description: 'Externos',
          icon: 'mdi-account-tie-hat',
          color: 'blue-grey',
          to: '/Registro_de_visitas',
          visible: () => this.id_oficina === '11' || this.id_usu === '11'
        }
      ]
    }
  },
  computed: {
    filteredModules() {
      return this.allModules.filter(module => 
        typeof module.visible === 'function' ? module.visible() : module.visible
      )
    }
  },
  created() {
    this.initializeUserData()
  },
  methods: {
    initializeUserData() {
      this.id_usu = sessionStorage.getItem('id_usu')
      this.id_oficina = sessionStorage.getItem('id_oficina')
    }
  }
}
</script>

<style scoped>
.dashboard-container {
  max-width: 1400px;
  padding-top: 24px;
  padding-bottom: 24px;
}
</style>