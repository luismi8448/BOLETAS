<template>
  <v-col
    class="mb-5"
    cols="12"
  >
    <h2 class="headline font-weight-bold mb-3">
      {{ title }}
    </h2>

    <v-row justify="center">
      <app-link
        v-for="(link, i) in links"
        :key="i"
        :link="link"
        class="subheading mx-3"
      />
    </v-row>
  </v-col>
</template>

<script>
import AppLink from '@/components/AppLink.vue';

export default {
  name: 'InfoSection',
  components: { AppLink },
  props: {
    title: {
      type: String,
      required: true
    },
    links: {
      type: Array,
      required: true
    }
  }
};
</script>