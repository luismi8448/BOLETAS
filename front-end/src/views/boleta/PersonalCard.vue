<template>
  <v-card class="mx-auto" color="transparent" elevation="0">
    <v-list-item three-line>
      <v-list-item-avatar tile size="70">
        <v-avatar size="70px">
          <img
            alt="Avatar"
            :src="foto 
              ? `${baseUrl}/bk_files/img/fotos_perfil/${idUsu}.jpg`
              : `${baseUrl}/bk_files/img/fotos_perfil/0.jpg`"
          />
        </v-avatar>
      </v-list-item-avatar>

      <v-list-item-content>
        <div class="text-overline">
          <v-chip class="mr-2">{{ boleta }}</v-chip>
          BOLETA: <strong class="red--text">{{ tipoBoleta }}</strong>
        </div>
        <div class="text-h6 ml-14">{{ nombre }}</div>
      </v-list-item-content>
    </v-list-item>
  </v-card>
</template>

<script>
import axios from 'axios';

export default {
  props: {
    nombre: String,
    boleta: String,
    tipoBoleta: String,
    foto: Boolean,
    idUsu: [String, Number]
  },
  data: () => ({
    baseUrl: axios.defaults.baseURL
  })
};
</script>