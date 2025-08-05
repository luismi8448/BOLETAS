<template>
  <v-container class="text-center">
    <v-row>
      <!-- Logo Section -->
      <v-col cols="12">
        <v-img
          :src="require('@/assets/logo.svg')"
          class="my-3"
          contain
          height="200"
          alt="Vuetify Logo"
        />
      </v-col>

      <!-- Welcome Section -->
      <welcome-section 
        :title="welcomeData.title"
        :description="welcomeData.description"
        :link="welcomeData.communityLink"
      />

      <!-- Info Sections -->
      <info-section
        v-for="(section, index) in infoSections"
        :key="`section-${index}`"
        :title="section.title"
        :links="section.links"
      />
    </v-row>
  </v-container>
</template>

<script>
import WelcomeSection from '@/components/WelcomeSection.vue';
import InfoSection from '@/components/InfoSection.vue';

export default {
  name: 'HelloWorld',
  components: {
    WelcomeSection,
    InfoSection
  },
  data: () => ({
    welcomeData: {
      title: 'Welcome to Vuetify',
      description: 'For help and collaboration with other Vuetify developers',
      communityLink: {
        text: 'Discord Community',
        href: 'https://community.vuetifyjs.com',
        external: true
      }
    },
    infoSections: [
      {
        title: "What's next?",
        links: [
          {
            text: 'Explore components',
            href: 'https://vuetifyjs.com/components/api-explorer',
            external: true
          },
          {
            text: 'Select a layout',
            href: 'https://vuetifyjs.com/getting-started/pre-made-layouts',
            external: true
          },
          {
            text: 'Frequently Asked Questions',
            href: 'https://vuetifyjs.com/getting-started/frequently-asked-questions',
            external: true
          }
        ]
      },
      {
        title: 'Important Links',
        links: [
          {
            text: 'Documentation',
            href: 'https://vuetifyjs.com',
            external: true
          },
          {
            text: 'Chat',
            href: 'https://community.vuetifyjs.com',
            external: true
          },
          {
            text: 'Made with Vuetify',
            href: 'https://madewithvuejs.com/vuetify',
            external: true
          },
          {
            text: 'Twitter',
            href: 'https://twitter.com/vuetifyjs',
            external: true
          },
          {
            text: 'Articles',
            href: 'https://medium.com/vuetify',
            external: true
          }
        ]
      },
      {
        title: 'Ecosystem',
        links: [
          {
            text: 'vuetify-loader',
            href: 'https://github.com/vuetifyjs/vuetify-loader',
            external: true
          },
          {
            text: 'github',
            href: 'https://github.com/vuetifyjs/vuetify',
            external: true
          },
          {
            text: 'awesome-vuetify',
            href: 'https://github.com/vuetifyjs/awesome-vuetify',
            external: true
          }
        ]
      }
    ]
  })
};
</script>