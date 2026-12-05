<script setup lang="ts">
import {
  CATEGORY_EMOJI,
  CATEGORY_GRADIENT,
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  type Tour,
} from '@/types';

defineProps<{ tour: Tour }>();
</script>

<template>
  <v-card class="tour-card h-100 d-flex flex-column" :to="`/tours/${tour.slug}`" hover>
    <div
      class="tour-card__media d-flex align-center justify-center"
      :style="{ background: CATEGORY_GRADIENT[tour.category] }"
    >
      <span class="tour-card__emoji">{{ CATEGORY_EMOJI[tour.category] }}</span>
      <v-chip
        class="position-absolute category-chip"
        size="small"
        color="white"
        variant="flat"
      >
        {{ CATEGORY_LABELS[tour.category] }}
      </v-chip>
    </div>

    <v-card-item class="flex-grow-0">
      <v-card-title class="text-subtitle-1 font-weight-bold line-clamp-2">
        {{ tour.title }}
      </v-card-title>
      <v-card-subtitle class="pt-1">
        ⏱ {{ tour.durationHours }} h · {{ DIFFICULTY_LABELS[tour.difficulty] }}
      </v-card-subtitle>
    </v-card-item>

    <v-card-text class="flex-grow-1 pt-0 text-body-2 text-medium-emphasis line-clamp-2">
      {{ tour.summary }}
    </v-card-text>

    <v-card-actions class="px-4 pb-4 pt-0">
      <div class="text-h6 text-primary font-weight-bold">${{ tour.priceUsd }}</div>
      <span class="text-caption text-medium-emphasis ms-1">/ persona</span>
      <v-spacer />
      <v-btn color="primary" variant="flat" size="small" :to="`/tours/${tour.slug}`">Ver más</v-btn>
    </v-card-actions>
  </v-card>
</template>

<style scoped>
.tour-card {
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.tour-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 28px rgba(15, 118, 110, 0.18);
}
.tour-card__media {
  position: relative;
  height: 140px;
}
.tour-card__emoji {
  font-size: 3.2rem;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.25));
}
.category-chip {
  position: absolute;
  top: 10px;
  left: 10px;
  color: #0f766e !important;
}
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
