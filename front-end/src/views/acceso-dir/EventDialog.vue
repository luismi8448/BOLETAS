<template>
  <v-menu
    v-model="modelValue"
    :close-on-content-click="false"
    :activator="activator"
    offset-x
    max-width="400"
  >
    <v-card>
      <v-toolbar :color="event.color" dark>
        <v-icon left>{{ eventIcon }}</v-icon>
        <v-toolbar-title>{{ event.name }}</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn icon @click="modelValue = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <v-card-text>
        <v-row class="mb-2">
          <v-col cols="12">
            <div class="text-subtitle-1">
              <v-icon small class="mr-1">mdi-clock-outline</v-icon>
              {{ formattedDate }}
            </div>
          </v-col>
        </v-row>
        <v-row v-if="event.details">
          <v-col cols="12">
            <div class="text-body-1">{{ event.details }}</div>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" text @click="modelValue = false">
          Cerrar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-menu>
</template>

<script>
export default {
  name: 'EventDialog',
  props: {
    value: Boolean,
    event: {
      type: Object,
      required: true
    },
    activator: {
      type: [HTMLElement, String],
      default: null
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value;
      },
      set(value) {
        this.$emit('input', value);
      }
    },
    eventIcon() {
      const icons = {
        'Feriado': 'mdi-flag',
        'Reunión': 'mdi-account-group',
        'Evento': 'mdi-calendar-star',
        'Recordatorio': 'mdi-alarm'
      };
      return icons[this.event.category] || 'mdi-calendar';
    },
    formattedDate() {
      if (this.event.allDay) {
        return new Date(this.event.start).toLocaleDateString('es-BO', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      }
      return `${new Date(this.event.start).toLocaleString()} - ${new Date(this.event.end).toLocaleTimeString()}`;
    }
  }
};
</script>