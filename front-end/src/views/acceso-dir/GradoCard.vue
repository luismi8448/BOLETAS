<template>
  <v-card class="grado-card" elevation="2">
    <v-img
      :src="grado.imagen"
      :alt="'Distintivo de ' + grado.nombre"
      height="200px"
      contain
      class="grado-imagen"
    >
      <template v-slot:placeholder>
        <v-row class="fill-height ma-0" align="center" justify="center">
          <v-progress-circular indeterminate color="primary"></v-progress-circular>
        </v-row>
      </template>
    </v-img>
    
    <v-card-title class="grado-nombre">
      {{ grado.nombre }}
    </v-card-title>
    
    <v-card-subtitle class="grado-subtitulo pb-0">
      DESCRIPCIÓN
    </v-card-subtitle>
    
    <v-card-text class="grado-descripcion">
      {{ grado.descripcion }}
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'GradoCard',
  props: {
    grado: {
      type: Object,
      required: true
    }
  }
};
</script>

<style scoped>
.grado-card {
  height: 100%;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.grado-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15) !important;
}

.grado-imagen {
  background-color: #f5f5f5;
}

.grado-nombre {
  word-break: break-word;
  font-size: 1rem;
  line-height: 1.3;
  padding-bottom: 8px;
}

.grado-subtitulo {
  color: #FFC107 !important;
  font-weight: bold;
}

.grado-descripcion {
  font-size: 0.875rem;
  color: #333;
  padding-top: 8px;
}

@media (max-width: 600px) {
  .grado-nombre {
    font-size: 0.9rem;
  }
  
  .grado-descripcion {
    font-size: 0.8rem;
  }
}
</style>