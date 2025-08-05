<template>
  <v-card class="user-profile-card">
    <v-img
      :src="userPhoto"
      :aspect-ratio="1.4"
      class="user-photo"
    >
      <v-card-actions class="status-container">
        <v-chip outlined class="status-chip">
          <v-icon color="success" class="mr-2" small>mdi-circle</v-icon>
          En línea
        </v-chip>
      </v-card-actions>
    </v-img>

    <v-card-text class="profile-actions">
      <v-chip class="mr-2" link to="/Mi_cuenta">
        <v-icon left>mdi-account</v-icon>
        Mi cuenta
      </v-chip>
      <v-chip class="mr-2" link to="/Intranet">
        <v-icon left>mdi-home</v-icon>
        Principal
      </v-chip>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'UserProfileCard',
  props: {
    user: {
      type: Object,
      required: true
    }
  },
  computed: {
    userPhoto() {
      const baseUrl = process.env.VUE_APP_API_URL || ''
      return this.user.photo 
        ? `${baseUrl}/bk_files/img/fotos_perfil/${this.user.id}.jpg`
        : `${baseUrl}/bk_files/img/fotos_perfil/0.jpg`
    }
  }
}
</script>

<style scoped>
.user-profile-card {
  border-radius: 0;
}

.user-photo {
  position: relative;
}

.status-container {
  position: absolute;
  bottom: 16px;
  left: 0;
}

.status-chip {
  background-color: rgba(0, 0, 0, 0.5);
}

.profile-actions {
  padding: 16px;
}
</style>