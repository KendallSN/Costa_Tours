<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import TourCard from '@/components/TourCard.vue';
import { api } from '@/services/http';
import {
  DESTINATION_IMAGES,
  HERO_OVERLAY,
  PHOTO_OVERLAY,
  photoBackground,
} from '@/theme/destinations';
import type { PaginatedTours, Tour } from '@/types';

const featured = ref<Tour[]>([]);
const loading = ref(true);
const error = ref('');

/** Fallback frames while the catalog loads or when it has no photos. */
const heroFallback = Object.values(DESTINATION_IMAGES);

/**
 * Hero background cycles through the featured tours' own photos (Cloudinary or
 * seeded), de-duplicated. Until the catalog responds, the bundled destination
 * photos keep the hero alive.
 */
const heroImages = computed<string[]>(() => {
  const fromTours = featured.value
    .flatMap((tour) => tour.images ?? [])
    .filter((image): image is string => Boolean(image));
  const unique = [...new Set(fromTours)];
  return unique.length ? unique : heroFallback;
});

// Native CSS crossfade: the top photo animates its opacity down while the next
// photo waits behind it. The browser owns the timing; JS only reacts to the
// `animationend` event to advance to the following image.
const FADE_MS = 6000;
const HOLD_MS = 4000;

const activeIdx = ref(0);
const restartToken = ref(0);

const underIdx = computed(
  () => (activeIdx.value + 1) % Math.max(heroImages.value.length, 1),
);

function advanceSlide(): void {
  if (heroImages.value.length <= 1) {
    return;
  }
  activeIdx.value = (activeIdx.value + 1) % heroImages.value.length;
}

function restartCarousel(): void {
  activeIdx.value = 0;
  restartToken.value += 1;
}

watch(heroImages, () => restartCarousel());

const perks = [
  {
    image: '/verified_icon.gif',
    title: 'Guías certificados',
    text: 'Experiencias seguras con locales expertos.',
  },
  {
    image: '/CostaRica_icon.gif',
    title: '100% Costa Rica',
    text: 'Volcanes, playas y selva en un solo lugar.',
  },
  {
    image: '/payment_icon.gif',
    title: 'Pago simulado',
    text: 'Reserva en segundos con la tarjeta 4242.',
  },
];

const destinations = [
  {
    name: 'Playas del Pacífico',
    eyebrow: 'Sol y arena',
    image: DESTINATION_IMAGES.goldenBeach,
    to: '/tours?category=playa',
  },
  {
    name: 'Selva y puentes colgantes',
    eyebrow: 'Naturaleza viva',
    image: DESTINATION_IMAGES.cloudBridge,
    to: '/tours?category=naturaleza',
  },
  {
    name: 'Aventura frente al mar',
    eyebrow: 'Olas y adrenalina',
    image: DESTINATION_IMAGES.surfAerial,
    to: '/tours?category=aventura',
  },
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
      <div class="hero__slides" aria-hidden="true">
        <div
          class="hero__slide"
          :style="photoBackground(heroImages[underIdx] ?? heroImages[0], HERO_OVERLAY)"
        />
        <div
          :key="`${restartToken}-${activeIdx}`"
          class="hero__slide hero__slide--current"
          :class="{ 'hero__slide--anim': heroImages.length > 1 }"
          :style="[
            photoBackground(heroImages[activeIdx] ?? heroImages[0], HERO_OVERLAY),
            { animationDuration: `${FADE_MS}ms`, animationDelay: `${HOLD_MS}ms` },
          ]"
          @animationend="advanceSlide"
        />
      </div>
      <div class="hero__scrim" aria-hidden="true" />
      <v-container class="py-16 py-md-20 hero__inner">
        <div class="hero__content">
          <v-chip class="mb-4 hero__chip" size="small">
            🌿 Turismo auténtico · Costa Rica
          </v-chip>
          <h1 class="hero__title">
            Vive Costa Rica<br />
            <span class="hero__title-accent">pura vida</span>
          </h1>
          <p class="hero__subtitle">
            Aventuras, playas y naturaleza con guías locales. Reserva en minutos con pago
            simulado.
          </p>
          <div class="d-flex flex-wrap ga-3 mt-8">
            <v-btn to="/tours" size="large" color="secondary" variant="flat" class="hero__cta">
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
          <v-card variant="flat" class="perk-card pa-4 h-100">
            <div class="d-flex align-center ga-3">
              <img :src="perk.image" :alt="perk.title" class="perk-icon" />
              <div>
                <div class="font-weight-bold">{{ perk.title }}</div>
                <div class="text-body-2 text-medium-emphasis">{{ perk.text }}</div>
              </div>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <section class="mb-10">
        <div class="d-flex align-end justify-space-between mb-4">
          <div>
            <h2 class="text-h5 font-weight-bold mb-1">Destinos que enamoran</h2>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Playas doradas, selva nublada y aventura frente al mar.
            </p>
          </div>
        </div>

        <v-row dense>
          <v-col v-for="spot in destinations" :key="spot.name" cols="12" sm="4">
            <v-card class="destination-card" height="220" :to="spot.to" hover>
              <div
                class="destination-card__photo"
                :style="photoBackground(spot.image, PHOTO_OVERLAY)"
              />
              <div class="destination-card__label">
                <div class="destination-card__eyebrow text-uppercase">{{ spot.eyebrow }}</div>
                <div class="text-h6 font-weight-bold text-white">{{ spot.name }}</div>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </section>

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
  position: relative;
  isolation: isolate;
  color: #fff;
  overflow: hidden;
  background-color: #0b3f2e;
}
.hero__slides {
  position: absolute;
  inset: 0;
  z-index: 0;
}
.hero__slide {
  position: absolute;
  inset: 0;
}
.hero__slide--current {
  will-change: opacity;
}
/* Native, browser-driven crossfade: the top photo slowly drops its opacity,
   revealing the next photo that already sits behind it. */
.hero__slide--anim {
  animation-name: hero-fade-out;
  animation-timing-function: ease-in-out;
  animation-fill-mode: forwards;
  animation-iteration-count: 1;
}
@keyframes hero-fade-out {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}
.hero__scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    radial-gradient(circle at 82% 18%, rgba(250, 204, 21, 0.28), transparent 45%),
    radial-gradient(circle at 12% 92%, rgba(13, 148, 136, 0.3), transparent 50%);
}
.hero__inner {
  position: relative;
  z-index: 2;
}
@media (prefers-reduced-motion: reduce) {
  .hero__slide--anim {
    animation: none;
  }
}
.hero__content {
  max-width: 640px;
}
.hero__chip {
  background: rgba(255, 255, 255, 0.16) !important;
  color: #fff !important;
  backdrop-filter: blur(4px);
  letter-spacing: 0.03em;
}
.hero__title {
  font-size: clamp(2.4rem, 6vw, 4rem);
  line-height: 1.05;
  font-weight: 800;
  margin: 0;
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.28);
}
.hero__title-accent {
  color: #fde68a;
}
.hero__subtitle {
  font-size: 1.15rem;
  margin-top: 1rem;
  max-width: 480px;
  color: rgba(255, 255, 255, 0.92);
}
.hero__cta {
  color: #0b3f2e !important;
  font-weight: 700;
}
.perk-card {
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(11, 107, 75, 0.1);
  box-shadow: 0 6px 18px rgba(11, 63, 46, 0.07);
}
.perk-icon {
  width: 44px;
  height: 44px;
  object-fit: contain;
  flex: 0 0 44px;
}
.destination-card {
  position: relative;
  overflow: hidden;
}
.destination-card__photo {
  position: absolute;
  inset: 0;
  transition: transform 0.5s ease;
}
.destination-card:hover .destination-card__photo {
  transform: scale(1.06);
}
.destination-card__label {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 14px;
}
.destination-card__eyebrow {
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  color: #fde68a;
  font-weight: 600;
}
</style>
