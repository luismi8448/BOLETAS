<template>
  <v-card flat color="transparent">
    <v-list-item three-line>
      <v-list-item-avatar size="80">
        <v-avatar size="80">
          <v-img
            :src="avatarUrl"
            :alt="`Foto de ${item.nombre_completo}`"
            :lazy-src="placeholderAvatar"
          >
            <template v-slot:placeholder>
              <v-row class="fill-height" align="center" justify="center">
                <v-icon size="48" color="grey lighten-1">mdi-account</v-icon>
              </v-row>
            </template>
          </v-img>
        </v-avatar>
      </v-list-item-avatar>

      <v-list-item-content>
        <v-list-item-title class="text-h6 mb-1">
          {{ item.nombre_completo }}
        </v-list-item-title>
        
        <v-list-item-subtitle class="text-overline mb-1">
          <strong class="primary--text">CARGO:</strong> {{ item.cargo }}
        </v-list-item-subtitle>
        
        <v-list-item-subtitle v-if="item.cumpleanio" class="red--text">
          <v-icon color="red">mdi-cake-variant-outline</v-icon>
          ¡CUMPLEAÑER{{ item.sexo === 'FEMENINO' ? 'A' : 'O' }} DEL MES!
        </v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
  </v-card>
</template>

<script>
export default {
  name: 'PersonalCard',
  props: {
    item: {
      type: Object,
      required: true
    }
  },
  computed: {
    avatarUrl() {
      return this.item.foto 
        ? `${this.$axios.defaults.baseURL}/bk_files/img/fotos_perfil/${this.item.id_usu}.jpg`
        : `${this.$axios.defaults.baseURL}/bk_files/img/fotos_perfil/0.jpg`;
    },
    placeholderAvatar() {
      return `${this.$axios.defaults.baseURL}/bk_files/img/fotos_perfil/0.jpg`;
    }
  }
};
</script>