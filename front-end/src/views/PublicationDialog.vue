<template>
  <v-dialog
    v-model="dialog"
    width="60%"
    transition="dialog-top-transition"
  >
    <v-card>
      <v-card-title class="text-h5 grey lighten-2">
        <v-icon>mdi-file</v-icon> CIRCULAR <v-spacer></v-spacer>
        <strong> CITE: D.E. Nro. 15/2022</strong>
      </v-card-title>
      
      <embed
        src="/pdf/publicaciones/CIRCULAR_CITE.pdf"
        type="application/pdf"
        width="100%"
        height="450px"
      />
      
      <v-card-actions>
        <v-pagination
          circle
          v-model="currentPage"
          :length="40"
          :total-visible="7"
          prev-icon="mdi-menu-left"
          next-icon="mdi-menu-right"
          @input="$emit('update:page', $event)"
        ></v-pagination>
        
        <v-spacer></v-spacer>
        
        <v-btn
          color="primary"
          text
          outlined
          @click="$emit('input', false)"
        >
          Aceptar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'PublicationDialog',
  props: {
    value: Boolean,
    currentPage: Number
  },
  computed: {
    dialog: {
      get() { return this.value },
      set(value) { this.$emit('input', value) }
    }
  }
}
</script>