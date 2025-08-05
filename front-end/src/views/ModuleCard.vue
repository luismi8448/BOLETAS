<template>
  <v-card :to="module.to" elevation="0" class="module-card">
    <v-alert
      prominent
      :color="module.color"
      border="left"
      elevation="2"
      colored-border
      :icon="module.icon"
    >
      <strong>{{ module.title }}</strong> <br />
      {{ module.description }}
    </v-alert>
  </v-card>
</template>

<script>
export default {
  name: 'ModuleCard',
  props: {
    module: {
      type: Object,
      required: true,
      validator: value => {
        return [
          'title',
          'description',
          'icon',
          'color',
          'to'
        ].every(prop => prop in value)
      }
    }
  }
}
</script>

<style scoped>
.module-card {
  transition: transform 0.2s;
  cursor: pointer;
}

.module-card:hover {
  transform: translateY(-4px);
}
</style>