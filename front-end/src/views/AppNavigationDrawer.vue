<template>
  <v-navigation-drawer 
    v-model="internalValue" 
    app 
    dark 
    class="navigation-drawer"
  >
    <user-profile-card :user="user" />
    
    <v-card class="mx-auto" flat>
      <v-list>
        <v-list-item link to="/Mi_cuenta">
          <v-list-item-icon>
            <v-icon>mdi-account</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Mi cuenta</v-list-item-title>
        </v-list-item>
        
        <v-list-item link to="/Intranet">
          <v-list-item-icon>
            <v-icon>mdi-home</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Principal</v-list-item-title>
        </v-list-item>
      </v-list>
      
      <v-divider></v-divider>
      
      <v-list>
        <template v-for="(item, index) in menuItems">
          <v-list-group
            :key="index"
            :prepend-icon="item.icon"
          >
            <template v-slot:activator>
              <v-list-item-content>
                <v-list-item-title class="text-caption">
                  {{ item.title }}
                </v-list-item-title>
              </v-list-item-content>
            </template>
            
            <v-list-item
              v-for="(subItem, subIndex) in item.items"
              :key="subIndex"
              :to="subItem.to"
              v-show="subItem.visible ? subItem.visible(user) : true"
            >
              <v-list-item-title class="text-caption ml-14">
                {{ subItem.title }}
              </v-list-item-title>
            </v-list-item>
          </v-list-group>
        </template>
      </v-list>
    </v-card>
  </v-navigation-drawer>
</template>

<script>
import UserProfileCard from './UserProfileCard'

export default {
  name: 'AppNavigationDrawer',
  components: {
    UserProfileCard
  },
  props: {
    value: Boolean,
    user: {
      type: Object,
      required: true
    },
    menuItems: {
      type: Array,
      required: true
    }
  },
  computed: {
    internalValue: {
      get() { return this.value },
      set(value) { this.$emit('input', value) }
    }
  }
}
</script>

<style scoped>
.navigation-drawer {
  background-color: #1e1e1e !important;
}
</style>