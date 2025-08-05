<template>
  <v-container fluid class="correos-container">
    <!-- Sección de correos institucionales -->
    <section class="mb-8">
      <breadcrumbs :items="breadcrumbsCorreos" />
      
      <v-card outlined>
        <v-card-title class="d-flex align-center">
          <v-text-field
            v-model="search"
            append-icon="mdi-magnify"
            label="Buscar"
            single-line
            hide-details
            outlined
            dense
            class="search-field"
          ></v-text-field>
          
          <v-tooltip bottom>
            <template v-slot:activator="{ on }">
              <v-btn 
                class="mx-2" 
                fab 
                dark 
                color="primary" 
                small
                v-on="on"
                @click="refreshData"
              >
                <v-icon dark>mdi-reload</v-icon>
              </v-btn>
            </template>
            <span>Actualizar lista</span>
          </v-tooltip>

          <v-spacer></v-spacer>

          <export-buttons 
            :data="registros" 
            :headers="headers"
            filename="Correos_Institucionales"
          />
        </v-card-title>

        <v-data-table
          :headers="headers"
          :items="filteredRegistros"
          :search="search"
          :loading="loading"
          :items-per-page="10"
          class="elevation-1"
        >
          <!-- Template para el nombre completo -->
          <template v-slot:item.nombre_completo="{ item }">
            <personal-card :item="item" />
          </template>

          <!-- Template para el correo institucional -->
          <template v-slot:item.correo_inst="{ item }">
            <v-chip
              color="primary"
              dark
              label
              :href="`mailto:${item.correo_inst}`"
            >
              <v-icon left>mdi-email</v-icon>
              {{ item.correo_inst }}
            </v-chip>
          </template>
        </v-data-table>
      </v-card>
    </section>

    <!-- Sección de servicios de correo -->
    <section>
      <breadcrumbs :items="breadcrumbsServicios" />
      
      <v-card outlined>
        <v-card-title class="justify-center">
          <h3 class="text-h5">PRINCIPALES SERVICIOS DE CORREO ELECTRÓNICO</h3>
        </v-card-title>
        
        <v-card-text>
          <v-row>
            <v-col
              v-for="(service, index) in emailServices"
              :key="index"
              cols="12"
              sm="6"
              md="3"
            >
              <service-card :service="service" />
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </section>
  </v-container>
</template>

<script>
import Breadcrumbs from '@/components/core/Breadcrumbs.vue';
import PersonalCard from '@/components/correos/PersonalCard.vue';
import ServiceCard from '@/components/correos/ServiceCard.vue';
import ExportButtons from '@/components/core/ExportButtons.vue';

export default {
  name: 'CorreosInstitucionales',
  components: {
    Breadcrumbs,
    PersonalCard,
    ServiceCard,
    ExportButtons
  },
  data: () => ({
    search: '',
    loading: false,
    registros: [],
    headers: [
      {
        text: 'PERSONAL',
        value: 'nombre_completo',
        class: 'primary--text',
        sortable: true,
        width: '40%'
      },
      {
        text: 'DEPARTAMENTO / ÁREA',
        value: 'oficina',
        class: 'primary--text',
        sortable: true
      },
      {
        text: 'CORREO INSTITUCIONAL',
        value: 'correo_inst',
        class: 'primary--text',
        sortable: false,
        align: 'center'
      }
    ],
    breadcrumbsCorreos: [
      { text: 'PRINCIPAL', to: '/Intranet', icon: 'mdi-home' },
      { text: 'CORREO INSTITUCIONAL DEL PERSONAL' }
    ],
    breadcrumbsServicios: [
      { text: 'PRINCIPAL', to: '/Intranet', icon: 'mdi-home' },
      { text: 'PRINCIPALES SERVICIOS DE CORREO ELECTRÓNICO' }
    ],
    emailServices: [
      {
        name: 'Webmail Institucional',
        url: 'http://webmail.covipol.gob.bo/',
        icon: 'webmail.svg',
        color: 'blue darken-2'
      },
      {
        name: 'Gmail',
        url: 'https://accounts.google.com/',
        icon: 'gmail.svg',
        color: 'red'
      },
      {
        name: 'Outlook',
        url: 'https://outlook.live.com/owa/',
        icon: 'outlook.svg',
        color: 'blue'
      },
      {
        name: 'Yahoo Mail',
        url: 'https://login.yahoo.com/',
        icon: 'yahoo.svg',
        color: 'purple'
      }
    ]
  }),
  computed: {
    filteredRegistros() {
      return this.registros.map(item => ({
        ...item,
        cumpleanio: this.checkBirthday(item.fecha_nac)
      }));
    }
  },
  created() {
    this.fetchData();
  },
  methods: {
    async fetchData() {
      this.loading = true;
      try {
        const response = await this.$axios.post('/ListarCorreos');
        this.registros = response.data;
      } catch (error) {
        console.error('Error fetching data:', error);
        this.$toast.error('Error al cargar los datos');
      } finally {
        this.loading = false;
      }
    },
    refreshData() {
      this.fetchData();
    },
    checkBirthday(dateString) {
      if (!dateString) return false;
      const date = new Date(dateString);
      const today = new Date();
      return date.getMonth() === today.getMonth();
    }
  }
};
</script>

<style scoped>
.correos-container {
  max-width: 1200px;
  margin: 0 auto;
}

.search-field {
  max-width: 300px;
}

.v-data-table {
  margin-top: 16px;
}
</style>