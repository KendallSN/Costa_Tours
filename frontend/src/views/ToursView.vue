<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import TourCard from '@/components/TourCard.vue';
import { api } from '@/services/http';
import {
  CATEGORY_LABELS,
  type PaginatedTours,
  type Tour,
  type TourCategory,
} from '@/types';

const tours = ref<Tour[]>([]);
const total = ref(0);
const page = ref(1);
const limit = 9;
const totalPages = ref(1);
const loading = ref(true);
const error = ref('');

const search = ref('');
const category = ref<TourCategory | null>(null);
const sort = ref<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance');

const categories = Object.entries(CATEGORY_LABELS) as [TourCategory, string][];
const sorts = [
  { title: 'Recomendados', value: 'relevance' },
  { title: 'Menor precio', value: 'price-asc' },
  { title: 'Mayor precio', value: 'price-desc' },
  { title: 'Mejor valorados', value: 'rating' },
];

let debounce: ReturnType<typeof setTimeout> | undefined;

async function load(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    const data = await api.get<PaginatedTours>('/tours', {
      q: search.value || undefined,
      category: category.value ?? undefined,
      sort: sort.value,
      page: page.value,
      limit,
    });
    tours.value = data.items;
    total.value = data.total;
    totalPages.value = data.totalPages;
  } catch {
    error.value = 'No pudimos cargar los tours. Intenta de nuevo.';
  } finally {
    loading.value = false;
  }
}

watch([search], () => {
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    page.value = 1;
    void load();
  }, 350);
});

watch([category, sort], () => {
  page.value = 1;
  void load();
});

watch(page, () => void load());

onMounted(() => void load());
</script>

<template>
  <v-container class="py-8">
    <h1 class="text-h4 font-weight-bold mb-1">Nuestros tours</h1>
    <p class="text-body-2 text-medium-emphasis mb-6">
      {{ total }} experiencias disponibles en todo Costa Rica.
    </p>

    <v-card variant="flat" color="surface" class="pa-4 mb-6 filter-card">
      <v-row dense align="center">
        <v-col cols="12" md="4">
          <v-text-field
            v-model="search"
            label="Buscar destino o actividad"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
          />
        </v-col>
        <v-col cols="12" md="5">
          <div class="d-flex flex-wrap ga-2">
            <v-chip
              :variant="category === null ? 'flat' : 'outlined'"
              :color="category === null ? 'primary' : 'default'"
              @click="category = null"
            >
              Todos
            </v-chip>
            <v-chip
              v-for="[value, label] in categories"
              :key="value"
              :variant="category === value ? 'flat' : 'outlined'"
              :color="category === value ? 'primary' : 'default'"
              @click="category = value"
            >
              {{ label }}
            </v-chip>
          </div>
        </v-col>
        <v-col cols="12" md="3">
          <v-select
            v-model="sort"
            :items="sorts"
            item-title="title"
            item-value="value"
            variant="outlined"
            density="comfortable"
            hide-details
            label="Ordenar por"
          />
        </v-col>
      </v-row>
    </v-card>

    <v-alert v-if="error" type="warning" variant="tonal" class="mb-4">{{ error }}</v-alert>

    <v-row v-if="loading">
      <v-col v-for="n in 6" :key="n" cols="12" sm="6" lg="4">
        <v-skeleton-loader type="card" />
      </v-col>
    </v-row>

    <v-row v-else-if="tours.length">
      <v-col v-for="tour in tours" :key="tour._id" cols="12" sm="6" lg="4">
        <TourCard :tour="tour" />
      </v-col>
    </v-row>

    <v-alert v-else type="info" variant="tonal">
      No encontramos tours con esos filtros.
    </v-alert>

    <div v-if="totalPages > 1" class="d-flex justify-center mt-8">
      <v-pagination v-model="page" :length="totalPages" :total-visible="5" />
    </div>
  </v-container>
</template>

<style scoped>
.filter-card {
  border: 1px solid rgba(15, 118, 110, 0.12);
}
</style>
