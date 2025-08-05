<template>
  <v-card class="mx-auto" outlined elevation="2" shaped max-width="400">
    <v-img
      class="white--text align-end"
      height="200px"
      :src="page.image"
      :alt="`Logo ${page.title}`"
      contain
    >
      <v-card-title>{{ page.title }}</v-card-title>
    </v-img>

    <v-card-subtitle class="pb-0">{{ page.subtitle }}</v-card-subtitle>

    <v-card-actions>
      <v-btn
        :href="page.url"
        target="_blank"
        rel="noopener noreferrer"
        color="primary"
        large
        outlined
      >
        IR A LA PÁGINA
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
export default {
  name: "PageCard",
  props: {
    page: {
      type: Object,
      required: true
    }
  }
};
</script>