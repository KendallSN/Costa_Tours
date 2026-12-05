<script setup lang="ts">
import { onMounted, ref } from 'vue';
import TourCard from '@/components/TourCard.vue';
import { api } from '@/services/http';
import type { PaginatedTours, Tour } from '@/types';

const featured = ref<Tour[]>([]);
const loading = ref(true);
const error = ref('');

const perks = [
  { icon: 'mdi-shield-check', title: 'Guías certificados', text: 'Experiencias seguras con locales expertos.' },
  { icon: 'mdi-earth', title: '100% Costa Rica', text: 'Volcanes, playas y selva en un solo lugar.' },
  { icon: 'mdi-credit-card-check', title: 'Pago simulado', text: 'Reserva en segundos con la tarjeta 4242.' },
];

onMounted(async () => {
  try {
    const data = await api.get<PaginatedTours>('/tours', { limit: 6, sort: 'rating' });
    featured.value = data.items;
  } catch {
    error.value = 'No pudimos cargar los tours. ¿Está corriendo la API?';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div>
    <section class="hero">
      <v-container class="py-16 py-md-20">
        <div class="hero__content">
          <v-chip color="white" variant="flat" class="mb-4 hero__chip">
            🌿 Turismo auténtico · Costa Rica
          </v-chip>
          <h1 class="hero__title">
            Vive Costa Rica<br />
            <span class="hero__title-accent">pura vida</span>
          </h1>
          <p class="hero__subtitle">
            Aventuras, playas y naturaleza con guías locales. Reserva en minutos con pago simulado.
          </p>
          <div class="d-flex flex-wrap ga-3 mt-8">
            <v-btn to="/tours" size="large" color="white" variant="flat" class="text-primary">
              Explorar tours
            </v-btn>
            <v-btn to="/ingresar" size="large" variant="outlined" color="white">
              Probar demo
            </v-btn>
          </div>
        </div>
      </v-container>
    </section>

    <v-container class="py-10">
      <v-row class="mb-6">
        <v-col v-for="perk in perks" :key="perk.title" cols="12" md="4">
          <v-card variant="tonal" color="primary" class="pa-4 h-100">
            <div class="d-flex align-center ga-3">
              <v-icon :icon="perk.icon" size="32" />
              <div>
                <div class="font-weight-bold">{{ perk.title }}</div>
                <div class="text-body-2">{{ perk.text }}</div>
              </div>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <div class="d-flex align-end justify-space-between mb-4">
        <div>
          <h2 class="text-h5 font-weight-bold">Tours destacados</h2>
          <p class="text-body-2 text-medium-emphasis mb-0">Las experiencias mejor valoradas.</p>
        </div>
        <v-btn to="/tours" variant="text" color="primary" append-icon="mdi-arrow-right">
          Ver todos
        </v-btn>
      </div>

      <v-alert v-if="error" type="warning" variant="tonal" class="mb-4">{{ error }}</v-alert>

      <v-row v-if="loading">
        <v-col v-for="n in 6" :key="n" cols="12" sm="6" lg="4">
          <v-skeleton-loader type="card" />
        </v-col>
      </v-row>

      <v-row v-else-if="featured.length">
        <v-col v-for="tour in featured" :key="tour._id" cols="12" sm="6" lg="4">
          <TourCard :tour="tour" />
        </v-col>
      </v-row>

      <v-alert v-else type="info" variant="tonal">
        Todavía no hay tours. Ejecuta <code>npm run seed</code> para cargar los datos demo.
      </v-alert>
    </v-container>
  </div>
</template>

<style scoped>
.hero {
  background:
    radial-gradient(circle at 80% 20%, rgba(132, 204, 22, 0.35), transparent 45%),
    linear-gradient(135deg, #0f766e 0%, #0e7490 55%, #0369a1 100%);
  color: #fff;
}
.hero__content {
  max-width: 640px;
}
.hero__chip {
  background: rgba(255, 255, 255, 0.16) !important;
  color: #fff !important;
  backdrop-filter: blur(4px);
}
.hero__title {
  font-size: clamp(2.4rem, 6vw, 4rem);
  line-height: 1.05;
  font-weight: 800;
  margin: 0;
}
.hero__title-accent {
  color: #bef264;
}
.hero__subtitle {
  font-size: 1.15rem;
  margin-top: 1rem;
  max-width: 480px;
  color: rgba(255, 255, 255, 0.9);
}
</style>
