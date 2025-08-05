<template>
  <v-sheet height="64" class="calendar-toolbar">
    <v-toolbar flat>
      <v-btn outlined class="mr-4" color="grey darken-2" @click="$emit('navigate', 'today')">
        HOY DÍA
      </v-btn>
      <v-btn fab text small color="grey darken-2" @click="$emit('navigate', 'prev')">
        <v-icon small>mdi-chevron-left</v-icon>
      </v-btn>
      <v-btn fab text small color="grey darken-2" @click="$emit('navigate', 'next')">
        <v-icon small>mdi-chevron-right</v-icon>
      </v-btn>
      <v-toolbar-title v-if="calendarRef">
        {{ calendarRef.title }}
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-menu bottom right>
        <template v-slot:activator="{ on, attrs }">
          <v-btn outlined color="grey darken-2" v-bind="attrs" v-on="on">
            <span>{{ typeToLabel[type] }}</span>
            <v-icon right>mdi-menu-down</v-icon>
          </v-btn>
        </template>
        <v-list>
          <v-list-item @click="$emit('update:type', 'day')">
            <v-list-item-title>Día</v-list-item-title>
          </v-list-item>
          <v-list-item @click="$emit('update:type', 'week')">
            <v-list-item-title>Semana</v-list-item-title>
          </v-list-item>
          <v-list-item @click="$emit('update:type', 'month')">
            <v-list-item-title>Mes</v-list-item-title>
          </v-list-item>
          <v-list-item @click="$emit('update:type', '4day')">
            <v-list-item-title>4 Días</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-toolbar>
  </v-sheet>
</template>

<script>
export default {
  name: 'CalendarToolbar',
  props: {
    type: {
      type: String,
      default: 'month'
    },
    calendarRef: {
      type: Object,
      default: null
    }
  },
  data: () => ({
    typeToLabel: {
      month: 'Mes',
      week: 'Semana',
      day: 'Día',
      '4day': '4 Días'
    }
  })
};
</script>

<style scoped>
.calendar-toolbar {
  border-radius: 8px 8px 0 0;
  overflow: hidden;
}
</style>