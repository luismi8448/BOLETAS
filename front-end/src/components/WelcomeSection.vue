<template>
  <v-col class="mb-4">
    <h1 class="display-2 font-weight-bold mb-3">
      {{ title }}
    </h1>

    <p class="subheading font-weight-regular">
      {{ description }}
      <br>
      <app-link :link="link" />
    </p>
  </v-col>
</template>

<script>
import AppLink from '@/components/AppLink.vue';

export default {
  name: 'WelcomeSection',
  components: { AppLink },
  props: {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    link: {
      type: Object,
      required: true
    }
  }
};
</script>