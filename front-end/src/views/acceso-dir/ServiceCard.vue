<template>
  <v-hover v-slot="{ hover }">
    <v-card 
      :elevation="hover ? 6 : 2"
      :color="hover ? service.color : 'white'"
      dark
      class="service-card transition-swing"
      :style="{ borderBottom: `4px solid ${service.color}` }"
      @click="redirectToService"
    >
      <v-img
        :src="`img/email/${service.icon}`"
        :alt="`Logo ${service.name}`"
        height="150"
        contain
        class="align-end"
      >
        <template v-slot:placeholder>
          <v-row class="fill-height" align="center" justify="center">
            <v-progress-circular indeterminate color="grey lighten-5" />
          </v-row>
        </template>
        
        <v-card-title 
          class="text-h6 white--text"
          :class="{ 'text-shadow': hover }"
          style="background: rgba(0, 0, 0, 0.5)"
        >
          {{ service.name }}
        </v-card-title>
      </v-img>
    </v-card>
  </v-hover>
</template>

<script>
export default {
  name: 'ServiceCard',
  props: {
    service: {
      type: Object,
      required: true
    }
  },
  methods: {
    redirectToService() {
      window.open(this.service.url, '_blank', 'noopener,noreferrer');
    }
  }
};
</script>

<style scoped>
.service-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.text-shadow {
  text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.8);
}

.transition-swing {
  transition: v-bind("$vuetify.animation.swing");
}
</style>