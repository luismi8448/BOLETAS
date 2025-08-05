<template>
  <v-container fluid class="pa-0">
    <!-- Navegación mejorada -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Contenido principal -->
    <v-row class="mt-4">
      <v-col 
        v-for="(pagina, index) in paginasInteres" 
        :key="index"
        cols="12" sm="6" md="4" lg="3"
      >
        <PaginaCard :pagina="pagina" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import PaginaCard from '@/components/PaginaCard.vue';

export default {
  name: 'PaginasDeInteres',
  components: {
    PaginaCard
  },
  data: () => ({
    breadcrumbs: [
      {
        text: 'Principal',
        disabled: false,
        href: '/Intranet',
      },
      {
        text: 'Páginas de Interés',
        disabled: true,
      }
    ],
    paginasInteres: [
      {
        titulo: 'POLICÍA BOLIVIANA',
        subtitulo: 'Página oficial',
        imagen: 'img/img-links/policia_boliviana.png',
        url: 'https://www.policia.bo/',
        color: 'primary'
      },
      {
        titulo: 'MIN. DE GOBIERNO',
        subtitulo: 'Página oficial',
        imagen: 'img/img-links/ministerio_de_gobierno.png',
        url: 'https://www.mingobierno.gob.bo/',
        color: 'secondary'
      },
      {
        titulo: 'MIN. DE ECONOMÍA',
        subtitulo: 'Página oficial',
        imagen: 'img/img-links/ministerio_de_economia.png',
        url: 'https://www.economiayfinanzas.gob.bo/',
        color: 'accent'
      },
      {
        titulo: 'MIN. DE SALUD Y DEP.',
        subtitulo: 'Página oficial',
        imagen: 'img/img-links/ministerio_de_salud.png',
        url: 'https://www.minsalud.gob.bo/',
        color: 'success'
      },
      {
        titulo: 'MIN. DE OBRAS PÚB.',
        subtitulo: 'Página oficial',
        imagen: 'img/img-links/ministerio_de_obras_publicas.png',
        url: 'https://www.oopp.gob.bo/',
        color: 'info'
      },
      {
        titulo: 'SICOES',
        subtitulo: 'Página oficial',
        imagen: 'img/img-links/sicoes.png',
        url: 'https://www.sicoes.gob.bo/portal/index.php',
        color: 'warning'
      }
    ]
  })
};
</script>

<style scoped>
/* Estilos específicos para el contenedor principal */
.container {
  padding: 0 12px;
}

/* Ajustes responsivos */
@media (max-width: 600px) {
  .v-col {
    padding: 8px;
  }
}
</style>