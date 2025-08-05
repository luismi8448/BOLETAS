<template>
  <v-snackbar
    v-model="value"
    :timeout="timeout"
    right
    bottom
    color="red"
  >
    <div class="error-message">
      Nombre de <strong class="white--text">USUARIO</strong> o
      <strong class="white--text">CONTRASEÑA</strong> incorrectos.
      <br />
      Consulte con el administrador de Sistemas.
    </div>
    
    <template v-slot:action="{ attrs }">
      <v-btn 
        dark 
        text 
        v-bind="attrs" 
        @click="value = false" 
        icon
      >
        <v-icon>mdi-close-circle</v-icon>
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script>
export default {
  name: 'AuthErrorSnackbar',
  props: {
    value: Boolean,
    timeout: {
      type: Number,
      default: 10000
    }
  }
}
</script>

<style scoped>
.error-message {
  line-height: 1.5;
}
</style>