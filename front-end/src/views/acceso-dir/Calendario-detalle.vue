<template>
  <v-container fluid class="calendar-detail-container">
    <v-row class="fill-height">
      <v-col>
        <!-- Toolbar del calendario -->
        <calendar-toolbar
          :type="type"
          :calendar-ref="$refs.calendar"
          @update:type="type = $event"
          @navigate="handleNavigation"
        />

        <!-- Calendario principal -->
        <v-sheet height="600" class="calendar-sheet">
          <v-calendar
            ref="calendar"
            v-model="focus"
            color="primary"
            locale="es"
            :events="filteredEvents"
            :event-color="getEventColor"
            :type="type"
            @click:event="showEventDetails"
            @click:more="viewDay"
            @click:date="viewDay"
            @change="fetchEvents"
          ></v-calendar>

          <!-- Diálogo de detalles del evento -->
          <event-dialog
            v-if="selectedEvent"
            v-model="selectedOpen"
            :event="selectedEvent"
            :activator="selectedElement"
            @close="selectedOpen = false"
          />
        </v-sheet>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import CalendarToolbar from './CalendarToolbar.vue';
import EventDialog from './EventDialog.vue';

export default {
  name: 'CalendarDetail',
  components: {
    CalendarToolbar,
    EventDialog
  },
  data: () => ({
    focus: '',
    type: 'month',
    selectedEvent: null,
    selectedElement: null,
    selectedOpen: false,
    events: [],
    eventCategories: [
      { name: 'Feriado', color: 'red', icon: 'mdi-flag' },
      { name: 'Reunión', color: 'blue', icon: 'mdi-account-group' },
      { name: 'Evento', color: 'green', icon: 'mdi-calendar-star' },
      { name: 'Recordatorio', color: 'orange', icon: 'mdi-alarm' }
    ],
    loading: false
  }),
  computed: {
    filteredEvents() {
      return this.events.map(event => ({
        ...event,
        timed: !event.allDay,
        color: this.eventCategories.find(cat => cat.name === event.category)?.color || 'primary'
      }));
    }
  },
  mounted() {
    this.initializeCalendar();
    this.fetchEvents();
  },
  methods: {
    initializeCalendar() {
      this.focus = this.$refs.calendar ? this.$refs.calendar.start : '';
    },
    
    async fetchEvents({ start, end }) {
      this.loading = true;
      try {
        // Ejemplo: Cargar eventos desde API
        // const response = await this.$axios.get('/api/events', {
        //   params: { start: start.date, end: end.date }
        // });
        // this.events = response.data;
        
        // Datos de ejemplo (reemplazar con llamada real a API)
        this.events = this.generateSampleEvents(start, end);
      } catch (error) {
        console.error('Error fetching events:', error);
        this.$toast.error('Error al cargar eventos');
      } finally {
        this.loading = false;
      }
    },
    
    generateSampleEvents(start, end) {
      const events = [];
      const days = (new Date(end.date) - new Date(start.date)) / (1000 * 60 * 60 * 24);
      
      // Feriados fijos
      const holidays = [
        { date: '2023-01-01', name: 'Año Nuevo', category: 'Feriado' },
        { date: '2023-05-01', name: 'Día del Trabajo', category: 'Feriado' },
        // Agregar más feriados...
      ];
      
      // Agregar eventos de ejemplo
      for (let i = 0; i < Math.min(days, 10); i++) {
        const date = new Date(new Date(start.date).getTime() + (i * 24 * 60 * 60 * 1000));
        if (Math.random() > 0.7) {
          events.push({
            name: `Reunión ${i + 1}`,
            start: date,
            end: new Date(date.getTime() + 60 * 60 * 1000),
            category: 'Reunión',
            details: 'Reunión de equipo importante',
            allDay: false
          });
        }
      }
      
      return [...events, ...holidays.filter(h => 
        new Date(h.date) >= new Date(start.date) && 
        new Date(h.date) <= new Date(end.date)
      )];
    },
    
    viewDay({ date }) {
      this.focus = date;
      this.type = 'day';
    },
    
    getEventColor(event) {
      return this.eventCategories.find(cat => cat.name === event.category)?.color || 'primary';
    },
    
    showEventDetails({ nativeEvent, event }) {
      this.selectedEvent = event;
      this.selectedElement = nativeEvent.target;
      this.selectedOpen = true;
      nativeEvent.stopPropagation();
    },
    
    handleNavigation(action) {
      if (action === 'today') {
        this.focus = '';
      } else if (action === 'prev') {
        this.$refs.calendar.prev();
      } else if (action === 'next') {
        this.$refs.calendar.next();
      }
    }
  }
};
</script>

<style scoped>
.calendar-detail-container {
  max-width: 1200px;
  margin: 0 auto;
}

.calendar-sheet {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 3px 5px rgba(0,0,0,0.1);
}

/* Mejoras de accesibilidad */
.v-calendar-weekly__head-day-label,
.v-calendar-daily__head-day-label {
  font-weight: bold;
}

.v-event {
  cursor: pointer;
  transition: transform 0.2s;
}

.v-event:hover {
  transform: scale(1.02);
  z-index: 2;
}
</style>