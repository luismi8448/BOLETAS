<template>
  <v-container fluid class="pa-0">
    <!-- Navegación mejorada -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <v-row justify="center">
      <!-- Columna izquierda (puede contener widgets laterales) -->
      <v-col cols="12" md="2" class="d-none d-md-flex">
        <v-card elevation="1" class="pa-2 fill-height" style="position: sticky; top: 80px;">
          <v-list dense nav>
            <v-list-item v-for="(survey, i) in availableSurveys" :key="i" @click="changeSurvey(survey)">
              <v-list-item-content>
                <v-list-item-title>{{ survey.title }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>

      <!-- Contenedor principal del formulario -->
      <v-col cols="12" md="8">
        <v-card elevation="1" class="pa-4">
          <v-alert v-if="!currentSurvey" type="info" class="mb-4">
            Seleccione una encuesta de la lista
          </v-alert>
          
          <div v-else>
            <v-card-title class="headline">
              {{ currentSurvey.title }}
              <v-spacer></v-spacer>
              <v-btn icon @click="refreshSurvey">
                <v-icon>mdi-refresh</v-icon>
              </v-btn>
            </v-card-title>
            
            <v-divider class="mb-4"></v-divider>
            
            <!-- Iframe responsivo -->
            <div class="iframe-container">
              <iframe 
                :src="currentSurvey.url" 
                frameborder="0" 
                marginheight="0" 
                marginwidth="0"
                @load="iframeLoaded"
              >
                Cargando encuesta...
              </iframe>
              <v-overlay :value="loading" absolute>
                <v-progress-circular indeterminate size="64"></v-progress-circular>
              </v-overlay>
            </div>
          </div>
        </v-card>
      </v-col>

      <!-- Columna derecha (puede contener información adicional) -->
      <v-col cols="12" md="2" class="d-none d-md-flex">
        <v-card elevation="1" class="pa-2 fill-height" style="position: sticky; top: 80px;">
          <v-card-title class="subtitle-1">Información</v-card-title>
          <v-card-text>
            <p class="caption">Complete las encuestas institucionales para ayudar a mejorar nuestros servicios.</p>
            <v-divider class="my-2"></v-divider>
            <p class="caption">Todas las respuestas son anónimas.</p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'EncuestasView',
  data: () => ({
    loading: true,
    breadcrumbs: [
      {
        text: 'Principal',
        disabled: false,
        href: '/Intranet',
      },
      {
        text: 'Encuestas',
        disabled: true,
        href: '/Encuestas',
      },
    ],
    availableSurveys: [
      {
        id: 1,
        title: 'Encuesta Institucional',
        url: 'https://docs.google.com/forms/d/e/1FAIpQLSdMw1gsnRsDY7i2u_dJNH56eyzDJNbc9bnCmeBHSHREFZ_mFA/viewform?embedded=true'
      },
      {
        id: 2,
        title: 'Satisfacción de Usuarios',
        url: 'https://docs.google.com/forms/d/e/ANOTHER_FORM_ID/viewform?embedded=true'
      }
    ],
    currentSurvey: null
  }),

  mounted() {
    // Cargar la primera encuesta por defecto
    if (this.availableSurveys.length > 0) {
      this.currentSurvey = this.availableSurveys[0];
    }
  },

  methods: {
    changeSurvey(survey) {
      this.currentSurvey = survey;
      this.loading = true;
    },
    
    refreshSurvey() {
      this.loading = true;
      // Forzar recarga del iframe
      const iframe = document.querySelector('.iframe-container iframe');
      if (iframe) {
        iframe.src = iframe.src;
      }
    },
    
    iframeLoaded() {
      this.loading = false;
    }
  }
}
</script>

<style scoped>
/* Contenedor responsivo para el iframe */
.iframe-container {
  position: relative;
  overflow: hidden;
  padding-top: 141%; /* Relación de aspecto 16:9 */
  height: 0;
}

.iframe-container iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: none;
}

/* Ajustes para breadcrumbs */
.v-breadcrumbs {
  padding: 12px 0 !important;
}

/* Ajustes responsivos */
@media (max-width: 960px) {
  .iframe-container {
    padding-top: 141%; /* Mantener relación para móviles */
  }
  
  .v-card {
    margin-bottom: 16px;
  }
}

/* Eliminar padding innecesario */
.container {
  padding: 0 12px !important;
}

/* Mejorar la lista de encuestas */
.v-list-item {
  cursor: pointer;
  min-height: 40px !important;
}

.v-list-item:hover {
  background-color: rgba(0, 0, 0, 0.04);
}
</style>