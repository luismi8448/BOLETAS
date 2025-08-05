<template>
  <v-card>
    <v-toolbar dark color="primary">
      <v-btn icon dark @click="$emit('close')">
        <v-icon>mdi-close</v-icon>
      </v-btn>
      <v-toolbar-title>Páginas de Interés</v-toolbar-title>
      <v-spacer></v-spacer>
      <v-toolbar-items>
        <v-btn dark text @click="$emit('close')">Cerrar</v-btn>
      </v-toolbar-items>
    </v-toolbar>

    <v-container>
      <v-row>
        <v-col
          v-for="(page, index) in importantPages"
          :key="index"
          cols="12"
          md="4"
          lg="3"
        >
          <page-card :page="page" />
        </v-col>
      </v-row>
    </v-container>
  </v-card>
</template>

<script>
import PageCard from './PageCard.vue';

export default {
  name: "PaginasImportantes",
  components: {
    PageCard
  },
  data: () => ({
    importantPages: [
      {
        title: "POLICIA BOLIVIANA",
        subtitle: "Página oficial",
        image: "img/img-links/policia_boliviana.png",
        url: "https://www.policia.bo/"
      },
      {
        title: "MIN. DE GOBIERNO",
        subtitle: "Página oficial",
        image: "img/img-links/ministerio_de_gobierno.png",
        url: "https://www.mingobierno.gob.bo/"
      },
      {
        title: "MIN. DE ECONOMÍA",
        subtitle: "Página oficial",
        image: "img/img-links/ministerio_de_economia.png",
        url: "https://www.economiayfinanzas.gob.bo/"
      },
      {
        title: "MIN. DE SALUD Y DEP.",
        subtitle: "Página oficial",
        image: "img/img-links/ministerio_de_salud.png",
        url: "https://www.minsalud.gob.bo/"
      },
      {
        title: "MIN. DE OBRAS PÚB.",
        subtitle: "Página oficial",
        image: "img/img-links/ministerio_de_obras_publicas.png",
        url: "https://www.oopp.gob.bo/"
      },
      {
        title: "SICOES",
        subtitle: "Página oficial",
        image: "img/img-links/sicoes.png",
        url: "https://www.sicoes.gob.bo/portal/index.php"
      }
    ]
  })
};
</script>