<template>
  <v-dialog v-model="value" :width="width">
    <v-card>
      <v-card-title class="text-h5 grey lighten-2">
        {{ title }}
      </v-card-title>

      <v-card-text>
        <br />
        <v-time-picker
          v-model="time"
          format="24hr"
          full-width
          use-seconds
        ></v-time-picker>
      </v-card-text>

      <v-divider></v-divider>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn large text outlined @click="value = false">
          Cancelar
        </v-btn>
        <v-btn large outlined color="primary" text @click="$emit('confirm')">
          <v-icon class="mr-2">mdi-content-save</v-icon> Guardar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    value: Boolean,
    title: {
      type: String,
      default: "Editar tiempo"
    },
    time: String,
    width: {
      type: String,
      default: "400"
    }
  },
  emits: ["confirm"]
};
</script>