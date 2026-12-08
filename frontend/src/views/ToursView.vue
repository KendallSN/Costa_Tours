<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import TourCard from '@/components/TourCard.vue';
import { api } from '@/services/http';
import {
  DESTINATION_IMAGES,
  PHOTO_OVERLAY,
  photoBackground,
} from '@/theme/destinations';
import {
  CATEGORY_LABELS,
  type PaginatedTours,
  type Tour,
  type TourCategory,
} from '@/types';

const route = useRoute();

const tours = ref<Tour[]>([]);
const total = ref(0);
const page = ref(1);
const limit = 9;
const totalPages = ref(1);
const loading = ref(true);
const error = ref('');

const search = ref('');
const categories = Object.entries(CATEGORY_LABELS) as [TourCategory, string][];
const initialCategory = route.query.category;
const category = ref<TourCategory | null>(
  categories.some(([value]) => value === initialCategory)
    ? (initialCategory as TourCategory)
    : null,
);
const sort = ref<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance');

const bannerStyle = photoBackground(DESTINATION_IMAGES.palmCoast, PHOTO_OVERLAY);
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
  <div>
    <section class="tours-banner" :style="bannerStyle">
      <v-container class="pt-14 pt-md-16 pb-8 pb-md-10">
        <h1 class="text-h4 font-weight-bold mb-1 text-white">Nuestros tours</h1>
        <p class="text-body-2 mb-0 banner-subtitle">
          {{ total }} experiencias disponibles en todo Costa Rica.
        </p>
      </v-container>
    </section>

    <v-container class="py-8">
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
  </div>
</template>
<style scoped>
.tours-banner {
  color: #fff;
  border-radius: 0 0 28px 28px;
}
.banner-subtitle {
  color: rgba(255, 255, 255, 0.86);
}
.filter-card {
  border: 1px solid rgba(11, 107, 75, 0.14);
  box-shadow: 0 8px 22px rgba(11, 63, 46, 0.06);
}
</style>
