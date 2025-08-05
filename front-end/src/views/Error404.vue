<template>
  <div class="error-container">
    <v-card
      class="error-card mx-auto"
      max-width="400"
      elevation="8"
    >
      <v-img
        src="/img/logo_intranet.png"
        contain
        height="120"
        class="error-logo"
      ></v-img>

      <v-card-title class="justify-center error-title">
        <v-icon large color="error" class="mr-2">mdi-alert-circle</v-icon>
        Error 404 - Página no encontrada
      </v-card-title>

      <v-card-text class="text-center error-message">
        La página que estás buscando no existe o ha sido movida.
        <br>
        Por favor, verifica la URL o navega usando el menú.
      </v-card-text>

      <v-divider></v-divider>

      <v-card-actions class="justify-center">
        <v-btn
          color="primary"
          depressed
          rounded
          large
          @click="goHome"
          class="error-action-btn"
        >
          <v-icon left>mdi-home</v-icon>
          Volver al inicio
        </v-btn>

        <v-btn
          color="secondary"
          text
          rounded
          large
          @click="goBack"
          class="error-action-btn"
        >
          <v-icon left>mdi-arrow-left</v-icon>
          Regresar
        </v-btn>
      </v-card-actions>

      <v-card-text class="text-center text-caption mt-2">
        Sistema Intranet COVIPOL - {{ currentYear }}
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
export default {
  name: 'Error404',
  data: () => ({
    currentYear: new Date().getFullYear()
  }),
  methods: {
    goHome() {
      this.$router.push('/');
    },
    goBack() {
      this.$router.go(-1);
    }
  }
}
</script>

<style scoped>
.error-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20px;
}

.error-card {
  padding: 20px;
  border-radius: 12px !important;
}

.error-logo {
  margin: 0 auto;
  max-width: 200px;
}

.error-title {
  font-size: 1.5rem;
  font-weight: 600;
  padding-top: 16px;
  color: #d32f2f;
}

.error-message {
  font-size: 1rem;
  color: #616161;
  padding: 16px 0;
}

.error-action-btn {
  margin: 8px;
  min-width: 150px;
}

@media (max-width: 600px) {
  .error-card {
    width: 100%;
    max-width: 100%;
  }
  
  .error-title {
    font-size: 1.2rem;
  }
  
  .error-message {
    font-size: 0.9rem;
  }
  
  .error-action-btn {
    min-width: 120px;
    font-size: 0.8rem;
  }
}
</style>
