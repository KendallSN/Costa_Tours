<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/services/http';
import { CATEGORY_IMAGE, DETAIL_OVERLAY, photoBackground } from '@/theme/destinations';
import {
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

const heroImage = computed(() =>
  tour.value ? (tour.value.images?.[0] ?? CATEGORY_IMAGE[tour.value.category]) : '',
);
const heroStyle = computed(() => photoBackground(heroImage.value, DETAIL_OVERLAY));
const extraPhotos = computed(() => tour.value?.images?.slice(1) ?? []);
const photoIndex = ref(0);

/** Rotating green/orange tones for the itinerary focus points. */
const DOT_TONES = ['itinerary-dot--green', 'itinerary-dot--orange', 'itinerary-dot--emerald'];

function dotTone(index: number): string {
  return DOT_TONES[index % DOT_TONES.length] ?? 'itinerary-dot--green';
}

function nextPhoto(): void {
  if (extraPhotos.value.length < 1) {
    return;
  }
  photoIndex.value = (photoIndex.value + 1) % extraPhotos.value.length;
}

function prevPhoto(): void {
  if (extraPhotos.value.length < 1) {
    return;
  }
  photoIndex.value = (photoIndex.value - 1 + extraPhotos.value.length) % extraPhotos.value.length;
}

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
    photoIndex.value = 0;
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
  <v-container class="pt-10 pb-6">
    <v-btn variant="text" prepend-icon="mdi-arrow-right" to="/tours" class="mb-4 font-weight-bold">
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
            class="detail-hero rounded-xl d-flex align-end pa-6 mb-4"
            :style="heroStyle"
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
          </div>

          <div v-if="extraPhotos.length" class="detail-gallery rounded-xl mb-6">
            <div
              class="detail-gallery__viewport"
              :style="photoBackground(extraPhotos[photoIndex]!)"
              role="img"
              :aria-label="`Galería de ${tour.title}, foto ${photoIndex + 1} de ${extraPhotos.length}`"
            />
            <template v-if="extraPhotos.length > 1">
              <v-btn
                class="detail-gallery__nav detail-gallery__nav--prev"
                icon="mdi-chevron-left"
                variant="flat"
                size="small"
                aria-label="Foto anterior"
                @click="prevPhoto"
              />
              <v-btn
                class="detail-gallery__nav detail-gallery__nav--next"
                icon="mdi-chevron-right"
                variant="flat"
                size="small"
                aria-label="Siguiente foto"
                @click="nextPhoto"
              />
              <div class="detail-gallery__counter">
                {{ photoIndex + 1 }} / {{ extraPhotos.length }}
              </div>
            </template>
          </div>

          <p class="text-body-1 mb-6">{{ tour.description }}</p>

          <v-row>
            <v-col cols="12" sm="6">
              <v-card class="include-card pa-4 h-100">
                <div class="card-heading mb-2">Incluye</div>
                <ul class="text-body-2 ps-4 mb-0">
                  <li v-for="item in tour.includes" :key="item">{{ item }}</li>
                </ul>
              </v-card>
            </v-col>
            <v-col cols="12" sm="6">
              <v-card class="exclude-card pa-4 h-100">
                <div class="card-heading mb-2">No incluye</div>
                <ul class="text-body-2 ps-4 mb-0">
                  <li v-for="item in tour.excludes" :key="item">{{ item }}</li>
                </ul>
              </v-card>
            </v-col>
          </v-row>

          <h2 class="text-h6 font-weight-bold mt-8 mb-3">Itinerario</h2>
          <div class="itinerary">
            <div
              v-for="(item, index) in tour.itinerary"
              :key="item.time + item.title"
              class="itinerary-item"
            >
              <div class="itinerary-marker" aria-hidden="true">
                <span class="itinerary-dot" :class="dotTone(index)" />
              </div>
              <div class="itinerary-content">
                <div class="font-weight-bold">{{ item.time }} — {{ item.title }}</div>
                <div class="text-body-2 text-medium-emphasis">{{ item.description }}</div>
              </div>
            </div>
          </div>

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
  min-height: 240px;
  overflow: hidden;
}
.detail-gallery {
  position: relative;
  overflow: hidden;
  background: #0b3f2e;
}
.detail-gallery__viewport {
  height: 280px;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
.detail-gallery__nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(11, 63, 46, 0.6) !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3) !important;
  transition: background-color 0.18s ease;
}
.detail-gallery__nav:hover {
  background: #eab308 !important;
  color: #0b3f2e !important;
}
.detail-gallery__nav--prev {
  left: 12px;
}
.detail-gallery__nav--next {
  right: 12px;
}
.detail-gallery__counter {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: rgba(11, 63, 46, 0.7);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 999px;
}
.include-card {
  background: #15803d !important;
  color: #ffffff;
}
.exclude-card {
  background: #c2410c !important;
  color: #ffffff;
}
.include-card .card-heading,
.exclude-card .card-heading {
  font-weight: 700;
  font-size: 1rem;
}
.sticky-card {
  position: sticky;
  top: 88px;
}
/* Normal-flow itinerary: a simple rail list. This intentionally avoids
   VTimeline, whose vertical variant forces `height: 100%` with grid layout
   and can overflow its column, drawing content over the page footer. */
.itinerary {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.itinerary-item {
  display: flex;
  gap: 16px;
}
.itinerary-marker {
  position: relative;
  flex: 0 0 24px;
  display: flex;
  justify-content: center;
  padding-top: 4px;
}
.itinerary-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  z-index: 1;
}
/* Focus-point tones: rotating greens and oranges. */
.itinerary-dot--green {
  background: #16a34a;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.18);
}
.itinerary-dot--emerald {
  background: #0b6b4b;
  box-shadow: 0 0 0 3px rgba(11, 107, 75, 0.18);
}
.itinerary-dot--orange {
  background: #ea580c;
  box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.2);
}
.itinerary-item:not(:last-child) .itinerary-marker::after {
  content: '';
  position: absolute;
  top: 24px;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 2px;
  background: rgba(11, 107, 75, 0.2);
}
.itinerary-content {
  flex: 1 1 auto;
  padding-bottom: 4px;
}
</style>
