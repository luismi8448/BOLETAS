<template>
  <v-container class="calendar-container">
    <v-card :loading="loading" class="calendar-card">
      <!-- Calendario -->
      <v-card-title class="calendar-header">
        <v-icon large class="mr-2">mdi-calendar-month</v-icon>
        CALENDARIO {{ currentYear }}
      </v-card-title>
      
      <v-card-text>
        <v-date-picker
          v-model="selectedDate"
          full-width
          locale="es"
          :events="holidaysDates"
          event-color="primary"
          :min="minDate"
          :max="maxDate"
          @change="handleDateChange"
        ></v-date-picker>
      </v-card-text>

      <v-divider class="mx-4"></v-divider>

      <!-- Días festivos -->
      <v-card-title class="holidays-header">
        <v-icon large class="mr-2">mdi-flag-outline</v-icon>
        DÍAS FESTIVOS
      </v-card-title>

      <v-card-text>
        <v-chip-group
          v-model="selectedHoliday"
          active-class="primary white--text"
          column
        >
          <v-chip
            v-for="(holiday, index) in holidays"
            :key="index"
            :value="holiday.date"
            filter
            @click="scrollToDate(holiday.date)"
          >
            {{ holiday.formattedDate }}, {{ holiday.name }}
          </v-chip>
        </v-chip-group>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
export default {
  name: 'CalendarView',
  data: () => ({
    selectedDate: new Date().toISOString().substr(0, 10),
    selectedHoliday: null,
    loading: false,
    holidays: [
      { date: '2022-01-01', name: 'Año nuevo' },
      { date: '2022-01-22', name: 'Día del Estado Plurinacional de Bolivia' },
      { date: '2022-02-28', name: 'Carnaval' },
      { date: '2022-03-01', name: 'Carnaval' },
      { date: '2022-04-15', name: 'Viernes Santo' },
      { date: '2022-05-01', name: 'Día del Trabajo' },
      { date: '2022-06-16', name: 'Corpus Christi' },
      { date: '2022-06-21', name: 'Año Nuevo Aymara' },
      { date: '2022-08-06', name: 'Día de la Independencia' },
      { date: '2022-08-17', name: 'Día de la Bandera' },
      { date: '2022-11-02', name: 'Día de Todos los Difuntos' },
      { date: '2022-12-25', name: 'Navidad' }
    ]
  }),
  computed: {
    currentYear() {
      return new Date().getFullYear();
    },
    holidaysDates() {
      return this.holidays.map(holiday => holiday.date);
    },
    minDate() {
      return `${this.currentYear}-01-01`;
    },
    maxDate() {
      return `${this.currentYear}-12-31`;
    },
    formattedHolidays() {
      return this.holidays.map(holiday => ({
        ...holiday,
        formattedDate: this.formatDate(holiday.date)
      }));
    }
  },
  methods: {
    formatDate(dateString) {
      const options = { day: 'numeric', month: 'long' };
      return new Date(dateString).toLocaleDateString('es-BO', options);
    },
    handleDateChange(date) {
      // Puedes agregar lógica cuando se cambia la fecha
      console.log('Fecha seleccionada:', date);
    },
    scrollToDate(date) {
      this.selectedDate = date;
      // Implementar scroll si es necesario
    }
  },
  watch: {
    selectedDate(newDate) {
      const selectedHoliday = this.holidays.find(h => h.date === newDate);
      this.selectedHoliday = selectedHoliday ? selectedHoliday.date : null;
    }
  }
};
</script>

<style scoped>
.calendar-container {
  max-width: 800px;
}

.calendar-card {
  border-radius: 12px;
  overflow: hidden;
}

.calendar-header,
.holidays-header {
  background-color: #f5f5f5;
  padding: 16px 24px;
}

/* Mejoras de accesibilidad */
.v-chip {
  cursor: pointer;
  transition: all 0.3s ease;
}

.v-chip:hover {
  transform: translateY(-2px);
  box-shadow: 0 3px 5px rgba(0,0,0,0.2);
}
</style>