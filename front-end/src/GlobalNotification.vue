<template>
  <v-snackbar
    v-model="show"
    :timeout="timeout"
    :color="color"
    multi-line
    right
    bottom
  >
    {{ message }}

    <template v-slot:action="{ attrs }">
      <v-btn
        text
        v-bind="attrs"
        @click="show = false"
      >
        Cerrar
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script>
export default {
  name: 'GlobalNotification',
  data: () => ({
    show: false,
    message: '',
    color: 'info',
    timeout: 6000
  }),
  created() {
    // Escuchar eventos globales de notificación
    this.$root.$on('show-notification', this.showNotification)
  },
  beforeDestroy() {
    this.$root.$off('show-notification', this.showNotification)
  },
  methods: {
    showNotification({ message, color = 'info', timeout = 6000 }) {
      this.message = message
      this.color = color
      this.timeout = timeout
      this.show = true
    }
  }
}
</script>