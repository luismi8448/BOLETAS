<template>
  <v-container fluid class="pa-0">
    <!-- Navegación -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Contenido principal -->
    <v-card class="mt-4" shaped>
      <v-data-table
        :headers="headers"
        :items="registros"
        :search="search"
        :loading="loading"
        loading-text="Cargando bitácora..."
        :items-per-page="10"
      >
        <template v-slot:top>
          <v-toolbar flat>
            <v-toolbar-title class="d-flex align-center">
              <v-text-field
                v-model="search"
                outlined
                dense
                prepend-icon="mdi-magnify"
                clearable
                label="Buscar en bitácora"
                single-line
                hide-details
                class="mr-4"
              ></v-text-field>
              
              <v-tooltip top>
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                    v-bind="attrs"
                    v-on="on"
                    @click="initialize"
                    color="orange"
                    dark
                    :loading="loading"
                  >
                    <v-icon left>mdi-refresh</v-icon>
                    Actualizar
                  </v-btn>
                </template>
                <span>Actualizar datos de la bitácora</span>
              </v-tooltip>
            </v-toolbar-title>
          </v-toolbar>
        </template>

        <!-- Formateo de fecha -->
        <template v-slot:item.fecha="{ item }">
          {{ formatDate(item.fecha) }}
        </template>

        <!-- Mensaje cuando no hay datos -->
        <template v-slot:no-data>
          <v-alert type="info" class="ma-4">
            No se encontraron registros en la bitácora
          </v-alert>
        </template>

        <!-- Mensaje cuando no hay resultados de búsqueda -->
        <template v-slot:no-results>
          <v-alert type="warning" class="ma-4">
            No se encontraron resultados para "{{ search }}"
          </v-alert>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script>
import axios from "axios";

export default {
  name: 'BitacoraView',
  data: () => ({
    breadcrumbs: [
      {
        text: 'Principal',
        disabled: false,
        href: '/Intranet',
      },
      {
        text: 'Bitácora de Actividades',
        disabled: true,
      }
    ],
    search: "",
    loading: false,
    refreshInterval: null,
    headers: [
      {
        text: "FECHA",
        value: "fecha",
        width: "120px",
        class: "primary white--text"
      },
      { 
        text: "HORA", 
        value: "hora", 
        width: "100px",
        class: "primary white--text" 
      },
      {
        text: "USUARIO",
        value: "nombre_usuario",
        class: "primary white--text"
      },      
      {
        text: "ACCIÓN REALIZADA",
        value: "accion_realizada",
        class: "primary white--text"
      },
      {
        text: "IP DEL EQUIPO",
        value: "ip_equipo",
        width: "150px",
        class: "primary white--text"
      },
    ],
    registros: []
  }),

  created() {
    this.initialize();
    this.setupAutoRefresh();
  },

  beforeDestroy() {
    clearInterval(this.refreshInterval);
  },

  methods: {
    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES');
    },

    async initialize() {
      this.loading = true;
      try {
        const response = await axios.post("/ListarBitacora");
        this.registros = response.data;
      } catch (error) {
        console.error("Error al cargar bitácora:", error);
        this.$toast.error("Error al cargar la bitácora");
      } finally {
        this.loading = false;
      }
    },

    setupAutoRefresh() {
      this.refreshInterval = setInterval(() => {
        this.initialize();
      }, 10000); // Actualizar cada 10 segundos
    }
  }
};
</script>

<style scoped>
/* Estilos específicos para el componente */
.v-data-table >>> .v-data-table-header {
  background-color: var(--v-primary-base);
}

.v-data-table >>> .v-data-table-header th span {
  color: white !important;
}

/* Ajustes para móviles */
@media (max-width: 960px) {
  .v-toolbar__content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .v-text-field {
    width: 100%;
    margin-bottom: 12px;
  }
  
  .v-btn {
    margin-bottom: 12px;
  }
}
</style>