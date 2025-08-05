<template>
  <div class="dashboard-header">
    <p class="text-h6 grey--text text--darken-2">
      <v-icon large class="mb-2" :color="color">{{ icon }}</v-icon>
      <strong :class="`${color}--text`">{{ title }}</strong> | {{ subtitle }}
    </p>
    <v-divider class="my-4"></v-divider>
  </div>
</template>

<script>
export default {
  name: 'DashboardHeader',
  props: {
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    icon: { type: String, default: 'mdi-home' },
    color: { type: String, default: 'primary' }
  }
}
</script>

<style scoped>
.dashboard-header {
  margin-bottom: 24px;
}
</style>