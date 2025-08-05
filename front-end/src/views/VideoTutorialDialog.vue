<template>
  <v-dialog
    v-model="value"
    fullscreen
    hide-overlay
    transition="dialog-bottom-transition"
  >
    <v-card color="black">
      <v-toolbar dark color="red" dense>
        <v-btn icon dark @click="value = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
        <v-toolbar-title>Manual de usuario</v-toolbar-title>
      </v-toolbar>
      
      <div class="video-container">
        <video 
          controls 
          autoplay
          :src="videoSrc"
          class="tutorial-video"
        >
          Tu navegador no soporta el elemento de video.
        </video>
      </div>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'VideoTutorialDialog',
  props: {
    value: Boolean
  },
  computed: {
    videoSrc() {
      return `${process.env.VUE_APP_API_URL || ''}/bk_files/video/video_manual.mp4`
    }
  }
}
</script>

<style scoped>
.video-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 48px);
}

.tutorial-video {
  width: 100%;
  max-width: 1200px;
  max-height: 100%;
}
</style>