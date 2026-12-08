<script setup lang="ts">
import { computed } from 'vue';
import { CATEGORY_IMAGE, photoBackground } from '@/theme/destinations';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, type Tour } from '@/types';

const props = defineProps<{ tour: Tour }>();

/** Cloudinary gallery first; the bundled category photo is only a fallback. */
const cover = computed(() => props.tour.images?.[0] ?? CATEGORY_IMAGE[props.tour.category]);
</script>

<template>
  <v-card class="tour-card h-100 d-flex flex-column" :to="`/tours/${tour.slug}`" hover>
    <div
      class="tour-card__media"
      :style="photoBackground(cover)"
      role="img"
      :aria-label="`Vista de ${CATEGORY_LABELS[tour.category]}`"
    >
      <v-chip
        class="position-absolute category-chip"
        size="small"
        color="white"
        variant="flat"
      >
        {{ CATEGORY_LABELS[tour.category] }}
      </v-chip>
      <div class="position-absolute media-caption">
        <span class="text-white text-body-2 font-weight-medium">
          ⏱ {{ tour.durationHours }} h · {{ DIFFICULTY_LABELS[tour.difficulty] }}
        </span>
      </div>
    </div>

    <v-card-item class="flex-grow-0">
      <v-card-title class="text-subtitle-1 font-weight-bold line-clamp-2">
        {{ tour.title }}
      </v-card-title>
      <v-card-subtitle class="pt-1">
        ⭐ {{ tour.rating.avg.toFixed(1) }} ({{ tour.rating.count }} reseñas)
      </v-card-subtitle>
    </v-card-item>

    <v-card-text class="flex-grow-1 pt-0 text-body-2 text-medium-emphasis line-clamp-2">
      {{ tour.summary }}
    </v-card-text>

    <v-card-actions class="px-4 pb-4 pt-0">
      <div class="text-h6 font-weight-bold price">${{ tour.priceUsd }}</div>
      <span class="text-caption text-medium-emphasis ms-1">/ persona</span>
      <v-spacer />
      <v-btn color="primary" variant="flat" size="small" :to="`/tours/${tour.slug}`">Ver más</v-btn>
    </v-card-actions>
  </v-card>
</template>

<style scoped>
.tour-card {
  overflow: hidden;
  border: 1px solid rgba(11, 107, 75, 0.08);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.tour-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 30px rgba(11, 63, 46, 0.22);
}
.tour-card__media {
  position: relative;
  height: 160px;
  overflow: hidden;
  transition: transform 0.4s ease;
}
.tour-card:hover .tour-card__media {
  transform: scale(1.05);
}
.category-chip {
  top: 10px;
  left: 10px;
  color: #0b3f2e !important;
  font-weight: 600;
}
.media-caption {
  left: 12px;
  bottom: 10px;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
}
.price {
  color: #0b6b4b;
}
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
