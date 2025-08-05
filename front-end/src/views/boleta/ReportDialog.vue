<template>
  <v-dialog v-model="dialogModel" :width="width" persistent>
    <v-card>
      <v-card-title class="text-h5 grey lighten-2">
        {{ title }}
      </v-card-title>
      
      <v-card-text>
        <slot>
          <v-container>
            <br />
            <h3 class="primary--text">Rango de fecha</h3>
            <br />
            <v-row align="center">
              <v-col cols="12" md="1">
                <strong class="primary--text">DEL</strong>
              </v-col>
              <v-col cols="12" md="5">
                <DatePicker
                  v-model="dateDelModel"
                  label="Fecha inicial"
                  prepend-icon="mdi-calendar"
                  outlined
                  dense
                  clearable
                />
              </v-col>
              <v-col cols="12" md="1">
                <strong class="primary--text">AL</strong>
              </v-col>
              <v-col cols="12" md="5">
                <DatePicker
                  v-model="dateAlModel"
                  label="Fecha final"
                  prepend-icon="mdi-calendar"
                  outlined
                  dense
                  clearable
                  :min-date="dateDelModel"
                />
              </v-col>
            </v-row>
          </v-container>
        </slot>
      </v-card-text>
      
      <v-divider></v-divider>
      
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn 
          text 
          outlined 
          large 
          @click="onCancel"
          class="mr-2"
        >
          Cancelar
        </v-btn>
        <v-btn 
          color="primary" 
          large 
          depressed 
          @click="onConfirm"
          :disabled="!areDatesValid"
        >
          <v-icon left>mdi-check</v-icon>
          Aceptar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import DatePicker from './DatePicker.vue';

export default {
  name: 'ReportDialog',
  components: { DatePicker },
  props: {
    value: {
      type: Boolean,
      required: true
    },
    title: {
      type: String,
      default: 'Reporte'
    },
    width: {
      type: String,
      default: '45%'
    },
    dateDel: {
      type: String,
      default: ''
    },
    dateAl: {
      type: String,
      default: ''
    }
  },
  emits: ['input', 'confirm', 'cancel'],
  computed: {
    dialogModel: {
      get() {
        return this.value;
      },
      set(value) {
        this.$emit('input', value);
      }
    },
    dateDelModel: {
      get() {
        return this.dateDel;
      },
      set(value) {
        this.$emit('update:dateDel', value);
      }
    },
    dateAlModel: {
      get() {
        return this.dateAl;
      },
      set(value) {
        this.$emit('update:dateAl', value);
      }
    },
    areDatesValid() {
      if (!this.dateDelModel || !this.dateAlModel) return false;
      return this.dateAlModel >= this.dateDelModel;
    }
  },
  methods: {
    onConfirm() {
      if (this.areDatesValid) {
        this.$emit('confirm');
        this.dialogModel = false;
      }
    },
    onCancel() {
      this.$emit('cancel');
      this.dialogModel = false;
    }
  }
};
</script>

<style scoped>
.v-card__actions {
  padding: 16px;
}
</style>