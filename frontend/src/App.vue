<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <v-app>
    <v-main>
      <v-fade-transition mode="out-in">
        <router-view :key="route.path" />
      </v-fade-transition>
    </v-main>
  </v-app>
</template>
