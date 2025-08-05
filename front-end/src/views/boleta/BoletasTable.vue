<template>
  <v-data-table
    :headers="headers"
    :items="items"
    :items-per-page="5"
    class="elevation-1"
  >
    <!-- Boleta -->
    <template v-slot:item.nro_boleta="{ item }">
      <strong class="ml-2">{{ item.nro_boleta }}</strong> <br />
      {{ item.tipo_boleta }}
    </template>

    <!-- Fecha hora salida -->
    <template v-slot:item.fecha_hora_salida="{ item }">
      <div v-if="item.fecha_hora_salida">
        {{ item.fecha_hora_salida }}
      </div>
      <div v-else>-- : -- : --</div>
    </template>

    <!-- Total tiempo salida retorno -->
    <template v-slot:item.tiempo_salida_retorno="{ item }">
      <strong v-if="item.tiempo_salida_retorno" class="success--text">
        {{ item.tiempo_salida_retorno }}
      </strong>
      <strong v-else class="success--text">-- : -- : --</strong>
    </template>

    <!-- Destino + Motivo -->
    <template v-slot:item.destino_salida="{ item }">
      {{ item.destino_salida }} <br />
      <strong class="primary--text text-caption">MOTIVO: </strong>
      {{ item.justificacion }}
    </template>

    <!-- Acciones -->
    <template v-slot:item.actions="{ item }">
      <v-icon 
        color="success" 
        @click="$emit('edit-time', item)"
      >
        mdi-timer-edit-outline
      </v-icon>
    </template>
  </v-data-table>
</template>

<script>
export default {
  props: {
    headers: Array,
    items: Array
  },
  emits: ["edit-time"]
};
</script>