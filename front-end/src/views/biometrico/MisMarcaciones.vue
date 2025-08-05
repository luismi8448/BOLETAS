<template>
  <v-container fluid class="pa-0">
    <!-- Notificación -->
    <v-snackbar
      v-model="snackbarConsulta"
      :timeout="timeout"
      color="primary"
      right
    >
      Búsqueda realizada correctamente
      <template v-slot:action="{ attrs }">
        <v-btn icon v-bind="attrs" @click="snackbarConsulta = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </template>
    </v-snackbar>

    <!-- Navegación -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Contenido principal -->
    <v-card class="mt-4">
      <v-card-title class="d-flex flex-column flex-md-row">
        <v-row>
          <v-col cols="12" md="4">
            <v-menu
              v-model="menuInicio"
              :close-on-content-click="false"
              transition="scale-transition"
              offset-y
              min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                  v-model="fechaInicio"
                  label="Fecha inicio"
                  prepend-icon="mdi-calendar"
                  readonly
                  outlined
                  dense
                  clearable
                  v-bind="attrs"
                  v-on="on"
                ></v-text-field>
              </template>
              <v-date-picker
                v-model="fechaInicio"
                @input="menuInicio = false"
                :max="fechaFinal"
                locale="es"
              ></v-date-picker>
            </v-menu>
          </v-col>

          <v-col cols="12" md="4">
            <v-menu
              v-model="menuFinal"
              :close-on-content-click="false"
              transition="scale-transition"
              offset-y
              min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                  v-model="fechaFinal"
                  label="Fecha final"
                  prepend-icon="mdi-calendar"
                  readonly
                  outlined
                  dense
                  clearable
                  v-bind="attrs"
                  v-on="on"
                ></v-text-field>
              </template>
              <v-date-picker
                v-model="fechaFinal"
                @input="menuFinal = false"
                :min="fechaInicio"
                :max="new Date().toISOString().substr(0, 10)"
                locale="es"
              ></v-date-picker>
            </v-menu>
          </v-col>

          <v-col cols="12" md="4" class="d-flex align-center">
            <v-btn
              color="orange"
              dark
              large
              @click="buscar"
              :loading="loading"
              block
            >
              <v-icon left>mdi-magnify</v-icon>
              Buscar
            </v-btn>
          </v-col>
        </v-row>
      </v-card-title>

      <v-data-table
        :headers="headers"
        :items="marcaciones"
        :items-per-page="10"
        :loading="loading"
        loading-text="Cargando marcaciones..."
        class="elevation-1"
      >
        <!-- Columna de Verificación -->
        <template v-slot:item.verificacion="{ item }">
          <v-tooltip top>
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                v-if="item.verificacion === 'HUELLA'"
                v-bind="attrs"
                v-on="on"
                large
                color="blue"
              >
                mdi-fingerprint
              </v-icon>
              <v-icon
                v-else-if="item.verificacion === 'ROSTRO'"
                v-bind="attrs"
                v-on="on"
                large
                color="green"
              >
                mdi-face-recognition
              </v-icon>
              <v-icon
                v-else-if="item.verificacion === 'PALMA'"
                v-bind="attrs"
                v-on="on"
                large
                color="purple"
              >
                mdi-palm-tree
              </v-icon>
            </template>
            <span>{{ item.verificacion }}</span>
          </v-tooltip>
        </template>

        <!-- Columna de Horario -->
        <template v-slot:item.horario="{ item }">
          <v-chip small color="grey lighten-2">
            {{ item.horario || 'CONTINUO' }}
          </v-chip>
        </template>

        <!-- Columna de Tardanza -->
        <template v-slot:item.tardanza="{ item }">
          <v-chip :color="item.rojo ? 'red' : 'grey'" dark small>
            {{ item.tardanza || '--:--' }}
          </v-chip>
        </template>

        <!-- Columna de Marcación -->
        <template v-slot:item.hora="{ item }">
          <div class="d-flex flex-column">
            <strong>{{ item.marcacion }}</strong>
            <span>{{ item.hora }}</span>
          </div>
        </template>

        <!-- Mensaje cuando no hay datos -->
        <template v-slot:no-data>
          <v-alert type="info" class="ma-4">
            No se encontraron marcaciones en el rango de fechas seleccionado
          </v-alert>
        </template>
      </v-data-table>
    </v-card>

    <!-- Resumen de atrasos -->
    <v-alert
      v-if="mostrarResumenAtrasos"
      border="left"
      colored-border
      type="warning"
      elevation="2"
      class="mt-4"
    >
      <div class="d-flex justify-space-between align-center">
        <div>
          <strong>Total de atrasos:</strong>
          <span class="red--text ml-2 text-h6">{{ totalAtraso }} [hh:mm]</span>
        </div>
        <v-icon color="warning">mdi-alert-circle</v-icon>
      </div>
    </v-alert>
  </v-container>
</template>

<script>
import axios from "axios";

export default {
  name: 'MisMarcaciones',
  data: () => ({
    breadcrumbs: [
      {
        text: 'Principal',
        disabled: false,
        href: '/Intranet',
      },
      {
        text: 'Mis Marcaciones',
        disabled: true,
      }
    ],
    fechaInicio: new Date().toISOString().substr(0, 10),
    fechaFinal: new Date().toISOString().substr(0, 10),
    menuInicio: false,
    menuFinal: false,
    snackbarConsulta: false,
    mostrarResumenAtrasos: false,
    totalAtraso: null,
    loading: false,
    timeout: 4000,
    headers: [
      {
        text: "FECHA",
        value: "fecha",
        align: "start",
        class: "primary white--text",
        width: "20%"
      },
      { 
        text: "HORARIO", 
        value: "horario", 
        class: "primary white--text",
        width: "15%",
        align: "center"
      },
      { 
        text: "MARCACIÓN", 
        value: "hora", 
        class: "primary white--text",
        width: "25%"
      },
      { 
        text: "ATRASO", 
        value: "tardanza", 
        class: "primary white--text",
        width: "15%",
        align: "center"
      },
      {
        text: "VERIFICACIÓN",
        value: "verificacion",
        class: "primary white--text",
        width: "15%",
        align: "center"
      },
    ],
    marcaciones: []
  }),

  methods: {
    async buscar() {
      this.loading = true;
      try {
        const response = await axios.post("/ListarMarcacion", {
          id_usu: sessionStorage.getItem("id_usu"),
          fechaInicio: this.fechaInicio,
          fechaFinal: this.fechaFinal,
        });
        
        this.marcaciones = response.data;
        this.totalAtraso = this.marcaciones[0]?.Total || '00:00';
        this.mostrarResumenAtrasos = true;
        this.snackbarConsulta = true;
      } catch (error) {
        console.error("Error al cargar marcaciones:", error);
        this.$toast.error("Error al cargar las marcaciones");
      } finally {
        this.loading = false;
      }
    },

    initialize() {
      this.buscar();
    }
  },

  created() {
    this.initialize();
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
  .v-card__title {
    padding: 16px;
  }
  
  .v-col {
    padding: 8px;
  }
}
</style>