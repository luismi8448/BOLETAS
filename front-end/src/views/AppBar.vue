<template>
  <v-app-bar 
    app 
    elevate-on-scroll 
    elevation="3" 
    color="grey lighten-4"
  >
    <v-app-bar-nav-icon @click="updateDrawer"></v-app-bar-nav-icon>
    
    <v-spacer />
    
    <notifications-menu />
    
    <user-menu 
      :user="user" 
      @logout="$emit('logout')"
    />
  </v-app-bar>
</template>

<script>
import NotificationsMenu from './NotificationsMenu'
import UserMenu from './UserMenu'

export default {
  name: 'AppBar',
  components: {
    NotificationsMenu,
    UserMenu
  },
  props: {
    drawer: Boolean,
    user: {
      type: Object,
      required: true
    }
  },
  methods: {
    updateDrawer() {
      this.$emit('update:drawer', !this.drawer)
    }
  }
}
</script>