<template>
  <a
    v-if="link.external"
    :href="link.href"
    target="_blank"
    rel="noopener noreferrer"
  >
    {{ link.text }}
  </a>
  <router-link
    v-else
    :to="link.href"
  >
    {{ link.text }}
  </router-link>
</template>

<script>
export default {
  name: 'AppLink',
  props: {
    link: {
      type: Object,
      required: true,
      validator: value => {
        return (
          typeof value.text === 'string' &&
          typeof value.href === 'string' &&
          typeof value.external === 'boolean'
        );
      }
    }
  }
};
</script>