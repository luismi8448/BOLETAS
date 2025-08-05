<template>
  <v-container fluid class="pa-0">
    <!-- Notificación -->
    <v-snackbar
      v-model="snackbarHoraAsignado"
      :timeout="timeout"
      absolute
      bottom
      right
      tile
      color="success"
    >
      {{ textHoraAsignado }}
      <template v-slot:action="{ attrs }">
        <v-btn
          icon
          color="white"
          text
          v-bind="attrs"
          @click="snackbarHoraAsignado = false"
        >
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
      <v-data-table
        :headers="headers"
        :items="registros"
        :search="search"
        :loading="loading"
        loading-text="Cargando solicitudes..."
        class="elevation-1"
      >
        <template v-slot:top>
          <v-toolbar flat>
            <v-toolbar-title class="text-h6">
              Bandeja de Solicitudes
            </v-toolbar-title>
            
            <v-spacer></v-spacer>
            
            <v-text-field
              v-model="search"
              dense
              prepend-icon="mdi-magnify"
              label="Buscar solicitud"
              placeholder="Nombre, cargo o boleta"
              outlined
              clearable
              class="mr-4"
              hide-details
            ></v-text-field>
            
            <v-chip color="grey lighten-2" large>
              <v-icon left color="red">mdi-clock-outline</v-icon>
              <span class="red--text text-h5">{{ hora }}</span>
            </v-chip>
          </v-toolbar>
        </template>

        <!-- Columna del Solicitante -->
        <template v-slot:item.nombre_completo="{ item }">
          <v-list-item three-line class="pl-0">
            <v-list-item-avatar tile size="80">
              <v-img
                :src="getProfileImage(item)"
                :alt="'Foto de ' + item.nombre_completo"
              ></v-img>
            </v-list-item-avatar>

            <v-list-item-content>
              <div class="d-flex align-center mb-1">
                <v-chip small class="mr-2">{{ item.nro_boleta }}</v-chip>
                <span class="text-overline">
                  <strong class="red--text">{{ item.tipo_boleta }}</strong>
                </span>
              </div>
              
              <v-list-item-title class="text-h6">
                {{ item.nombre_completo }}
              </v-list-item-title>
              
              <v-list-item-subtitle>
                <strong class="grey--text">CARGO:</strong> 
                <span class="primary--text">{{ item.cargo }}</span>
              </v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
        </template>

        <!-- Columna de Fecha de Salida -->
        <template v-slot:item.fecha_sal="{ item }">
          <v-chip v-if="item.fecha_sal" color="grey lighten-2">
            <v-icon left>mdi-calendar</v-icon>
            {{ formatDate(item.fecha_sal) }}
          </v-chip>
          <span v-else class="grey--text">No especificado</span>
        </template>

        <!-- Columna de Destino -->
        <template v-slot:item.destino_salida="{ item }">
          <div>
            <strong>{{ item.destino_salida || 'No especificado' }}</strong>
            <div class="text-caption mt-1">
              <strong class="orange--text">MOTIVO:</strong> 
              {{ item.justificacion || 'No especificado' }}
            </div>
          </div>
        </template>

        <!-- Columna de Autorización -->
        <template v-slot:item.autorizacion="{ item }">
          <div v-if="item.aut" class="text-center">
            <v-icon color="success" large>mdi-check-circle</v-icon>
            <div class="text-button success--text">Autorizado</div>
          </div>
          <v-btn
            v-else
            @click="autorizar(item)"
            color="primary"
            outlined
            :loading="loadingAutorizacion === item.id_boleta"
          >
            <v-icon left>mdi-shield-check</v-icon>
            Autorizar
          </v-btn>
        </template>

        <!-- Mensaje cuando no hay datos -->
        <template v-slot:no-data>
          <v-alert type="info" class="ma-4">
            No hay solicitudes pendientes de autorización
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
  name: 'BandejaView',
  data: () => ({
    baseUrl: axios.defaults.baseURL,
    loading: false,
    loadingAutorizacion: null,
    refreshInterval: null,
    snackbarHoraAsignado: false,
    textHoraAsignado: "Autorización registrada correctamente",
    timeout: 4000,
    search: "",
    hora: null,
    breadcrumbs: [
      {
        text: 'Principal',
        disabled: false,
        href: '/Intranet',
      },
      {
        text: 'Bandeja (Solicitantes)',
        disabled: true,
      }
    ],
    headers: [
      {
        text: "SOLICITANTE",
        value: "nombre_completo",
        class: "primary white--text",
        sortable: false,
        width: "40%"
      },
      {
        text: "FECHA SALIDA",
        value: "fecha_sal",
        class: "primary white--text",
        sortable: false,
        width: "15%"
      },
      {
        text: "DESTINO",
        value: "destino_salida",
        class: "primary white--text",
        sortable: false,
        width: "30%"
      },
      {
        text: "AUTORIZACIÓN",
        value: "autorizacion",
        align: "center",
        class: "primary white--text",
        sortable: false,
        width: "15%"
      }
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
    initialize() {
      this.loading = true;
      axios.post("/ListarBoletasParaAutorizacion", {
        id_usu: sessionStorage.getItem("id_usu"),
      })
      .then(response => {
        this.registros = response.data;
      })
      .catch(error => {
        console.error("Error al cargar solicitudes:", error);
        this.$toast.error("Error al cargar las solicitudes");
      })
      .finally(() => {
        this.loading = false;
      });
    },

    setupAutoRefresh() {
      // Actualizar hora cada segundo
      setInterval(() => {
        this.hora = new Date().toLocaleTimeString();
      }, 1000);

      // Actualizar datos cada 3 segundos
      this.refreshInterval = setInterval(() => {
        this.initialize();
      }, 3000);
    },

    getProfileImage(item) {
      return item.foto 
        ? `${this.baseUrl}/bk_files/img/fotos_perfil/${item.id_usu}.jpg`
        : `${this.baseUrl}/bk_files/img/fotos_perfil/0.jpg`;
    },

    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleDateString();
    },

    async autorizar(item) {
      this.loadingAutorizacion = item.id_boleta;
      
      try {
        let campo = '';
        if (item.id_inm_sup1 == sessionStorage.getItem("id_usu")) campo = "aprob_inm_sup1";
        if (item.id_inm_sup2 == sessionStorage.getItem("id_usu")) campo = "aprob_inm_sup2";
        if (item.id_inm_sup3 == sessionStorage.getItem("id_usu")) campo = "aprob_inm_sup3";
        if (item.id_inm_sup4 == sessionStorage.getItem("id_usu")) campo = "aprob_inm_sup4";

        if (!campo) {
          throw new Error("No se pudo determinar el campo de autorización");
        }

        await axios.post("/ActualizarAutorizacion", {
          id_boleta: item.id_boleta,
          campo: campo
        });

        this.snackbarHoraAsignado = true;
        this.initialize();
      } catch (error) {
        console.error("Error al autorizar:", error);
        this.$toast.error("Error al autorizar la solicitud");
      } finally {
        this.loadingAutorizacion = null;
      }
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
    margin: 12px 0;
  }
  
  .v-chip {
    margin-top: 8px;
  }
}
</style>