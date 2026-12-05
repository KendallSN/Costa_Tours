<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/services/http';
import {
  CATEGORY_EMOJI,
  CATEGORY_GRADIENT,
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  type Departure,
  type Tour,
} from '@/types';

const props = defineProps<{ slug: string }>();
const router = useRouter();

const tour = ref<Tour | null>(null);
const departures = ref<Departure[]>([]);
const loading = ref(true);
const error = ref('');
const selectedDeparture = ref<string | null>(null);
const guests = ref(2);

const selected = computed(() =>
  departures.value.find((departure) => departure.id === selectedDeparture.value),
);
const maxGuests = computed(() => selected.value?.available ?? 1);
const total = computed(() => (tour.value ? tour.value.priceUsd * guests.value : 0));
const canBook = computed(() => Boolean(selected.value) && guests.value >= 1);

const departureItems = computed(() =>
  departures.value.map((departure) => ({
    title: `${formatDate(departure.date)} · ${departure.available} cupos`,
    value: departure.id,
    props: { disabled: departure.available < 1 },
  })),
);

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('es-CR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

watch(guests, (value) => {
  if (value > maxGuests.value) {
    guests.value = maxGuests.value;
  }
  if (value < 1) {
    guests.value = 1;
  }
});

async function load(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    tour.value = await api.get<Tour>(`/tours/${props.slug}`);
    departures.value = await api.get<Departure[]>(`/tours/${tour.value._id}/departures`);
    const firstAvailable = departures.value.find((departure) => departure.available > 0);
    selectedDeparture.value = firstAvailable?.id ?? null;
  } catch {
    error.value = 'No encontramos este tour.';
  } finally {
    loading.value = false;
  }
}

function goToBooking(): void {
  if (!tour.value || !selectedDeparture.value) {
    return;
  }
  router.push({
    name: 'booking',
    params: { slug: tour.value.slug },
    query: { departureId: selectedDeparture.value, guests: String(guests.value) },
  });
}

onMounted(() => void load());
</script>

<template>
  <v-container class="py-6">
    <v-btn variant="text" prepend-icon="mdi-arrow-left" to="/tours" class="mb-4">
      Volver a tours
    </v-btn>

    <v-alert v-if="error" type="warning" variant="tonal">{{ error }}</v-alert>

    <div v-else-if="loading" class="d-flex justify-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <template v-else-if="tour">
      <v-row>
        <v-col cols="12" md="8">
          <div
            class="detail-hero rounded-xl d-flex align-end pa-6 mb-6"
            :style="{ background: CATEGORY_GRADIENT[tour.category] }"
          >
            <div>
              <v-chip color="white" variant="flat" size="small" class="mb-2">
                {{ CATEGORY_LABELS[tour.category] }}
              </v-chip>
              <h1 class="text-h4 font-weight-bold text-white mb-1">{{ tour.title }}</h1>
              <div class="text-white text-body-2">
                ⏱ {{ tour.durationHours }} h · {{ DIFFICULTY_LABELS[tour.difficulty] }} ·
                ⭐ {{ tour.rating.avg.toFixed(1) }} ({{ tour.rating.count }})
              </div>
            </div>
            <span class="detail-emoji">{{ CATEGORY_EMOJI[tour.category] }}</span>
          </div>

          <p class="text-body-1 mb-6">{{ tour.description }}</p>

          <v-row>
            <v-col cols="12" sm="6">
              <v-card variant="tonal" color="primary" class="pa-4 h-100">
                <div class="font-weight-bold mb-2">Incluye</div>
                <ul class="text-body-2 ps-4">
                  <li v-for="item in tour.includes" :key="item">{{ item }}</li>
                </ul>
              </v-card>
            </v-col>
            <v-col cols="12" sm="6">
              <v-card variant="tonal" color="warning" class="pa-4 h-100">
                <div class="font-weight-bold mb-2">No incluye</div>
                <ul class="text-body-2 ps-4">
                  <li v-for="item in tour.excludes" :key="item">{{ item }}</li>
                </ul>
              </v-card>
            </v-col>
          </v-row>

          <h2 class="text-h6 font-weight-bold mt-8 mb-3">Itinerario</h2>
          <v-timeline density="compact" side="end" truncate-line="both">
            <v-timeline-item
              v-for="item in tour.itinerary"
              :key="item.time + item.title"
              :dot-color="'primary'"
              size="small"
            >
              <div class="font-weight-bold">{{ item.time }} — {{ item.title }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ item.description }}</div>
            </v-timeline-item>
          </v-timeline>

          <v-card variant="tonal" class="pa-4 mt-4">
            <div class="d-flex align-center ga-2">
              <v-icon icon="mdi-map-marker" color="primary" />
              <span class="text-body-2">{{ tour.meetingPoint.address }}</span>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="4">
          <v-card class="pa-2 sticky-card" elevation="4">
            <v-card-item>
              <div class="text-h5 font-weight-bold text-primary">
                ${{ tour.priceUsd }}
                <span class="text-caption text-medium-emphasis font-weight-regular">/ persona</span>
              </div>
            </v-card-item>
            <v-card-text>
              <v-select
                v-model="selectedDeparture"
                :items="departureItems"
                label="Elige una fecha"
                variant="outlined"
                density="comfortable"
                :no-data-text="'No hay fechas disponibles'"
                class="mb-2"
              />
              <v-text-field
                v-model.number="guests"
                type="number"
                label="Personas"
                variant="outlined"
                density="comfortable"
                :min="1"
                :max="maxGuests"
                :disabled="!selectedDeparture"
              />

              <div class="d-flex justify-space-between text-body-1 mt-2 mb-4">
                <span class="text-medium-emphasis">Total</span>
                <span class="font-weight-bold">${{ total }}</span>
              </div>

              <v-btn
                color="primary"
                block
                size="large"
                :disabled="!canBook"
                @click="goToBooking"
              >
                Reservar ahora
              </v-btn>
              <p class="text-caption text-medium-emphasis text-center mt-3 mb-0">
                Pago simulado. No se realiza ningún cargo.
              </p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>

<style scoped>
.detail-hero {
  position: relative;
  min-height: 200px;
  overflow: hidden;
}
.detail-emoji {
  position: absolute;
  right: 1.5rem;
  bottom: 1rem;
  font-size: 5rem;
  opacity: 0.9;
}
.sticky-card {
  position: sticky;
  top: 88px;
}
</style>
