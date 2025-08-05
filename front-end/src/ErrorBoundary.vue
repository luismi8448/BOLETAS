<template>
  <slot v-if="!hasError"></slot>
  <v-alert
    v-else
    type="error"
    prominent
    class="ma-4"
  >
    <v-row align="center">
      <v-col class="grow">
        Ha ocurrido un error inesperado. Por favor recarga la página.
      </v-col>
      <v-col class="shrink">
        <v-btn @click="reloadPage">Recargar</v-btn>
      </v-col>
    </v-row>
  </v-alert>
</template>

<script>
export default {
  name: 'ErrorBoundary',
  data: () => ({
    hasError: false
  }),
  errorCaptured(err, vm, info) {
    this.hasError = true
    console.error('Error capturado:', err, info)
    // Aquí puedes enviar el error a un servicio de tracking como Sentry
    return false
  },
  methods: {
    reloadPage() {
      window.location.reload()
    }
  }
}
</script>