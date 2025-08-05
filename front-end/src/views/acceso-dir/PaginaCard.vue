<template>
  <v-card 
    class="pagina-card"
    :elevation="hover ? 4 : 2"
    @mouseover="hover = true"
    @mouseleave="hover = false"
  >
    <v-img
      :src="pagina.imagen"
      :alt="'Logo de ' + pagina.titulo"
      height="200px"
      class="align-end"
      gradient="to bottom, rgba(0,0,0,.1), rgba(0,0,0,.5)"
    >
      <v-card-title class="white--text">
        {{ pagina.titulo }}
      </v-card-title>
    </v-img>

    <v-card-subtitle class="pb-0">
      {{ pagina.subtitulo }}
    </v-card-subtitle>

    <v-card-actions>
      <v-btn
        :href="pagina.url"
        target="_blank"
        :color="pagina.color"
        block
        large
        outlined
        class="mt-2"
      >
        <v-icon left>mdi-open-in-new</v-icon>
        IR A LA PÁGINA
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
export default {
  name: 'PaginaCard',
  props: {
    pagina: {
      type: Object,
      required: true
    }
  },
  data: () => ({
    hover: false
  })
};
</script>

<style scoped>
.pagina-card {
  height: 100%;
  transition: all 0.3s ease;
}

.pagina-card:hover {
  transform: translateY(-5px);
}

.v-card__title {
  word-break: break-word;
  line-height: 1.2;
}

@media (max-width: 960px) {
  .v-card__title {
    font-size: 1rem;
  }
}
</style>