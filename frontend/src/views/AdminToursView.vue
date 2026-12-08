<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { api, ApiError } from '@/services/http';
import { CATEGORY_IMAGE, photoBackground } from '@/theme/destinations';
import {
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  type Difficulty,
  type PaginatedTours,
  type Tour,
  type TourCategory,
} from '@/types';

const tours = ref<Tour[]>([]);
const loading = ref(true);
const error = ref('');
const notice = ref('');

const dialog = ref(false);
const saving = ref(false);
const formError = ref('');
const uploadingFor = ref<string | null>(null);
const removingImage = ref<string | null>(null);
const removingTour = ref<string | null>(null);

const categories = Object.entries(CATEGORY_LABELS) as [TourCategory, string][];
const difficulties = Object.entries(DIFFICULTY_LABELS) as [Difficulty, string][];

const form = reactive({
  title: '',
  summary: '',
  description: '',
  category: 'aventura' as TourCategory,
  difficulty: 'moderado' as Difficulty,
  durationHours: 4,
  priceUsd: 80,
  maxCapacity: 16,
  address: 'San José, Costa Rica',
  lat: 9.9333,
  lng: -84.0833,
  isActive: true,
});

const canSave = computed(
  () =>
    form.title.trim().length >= 3 &&
    form.summary.trim().length >= 10 &&
    form.description.trim().length >= 20 &&
    form.address.trim().length >= 5,
);

function describe(caught: unknown, fallback: string): string {
  return caught instanceof ApiError ? caught.message : fallback;
}

function replaceTour(updated: Tour): void {
  const index = tours.value.findIndex((tour) => tour._id === updated._id);
  if (index >= 0) {
    tours.value[index] = updated;
  }
}

function resetForm(): void {
  form.title = '';
  form.summary = '';
  form.description = '';
  form.category = 'aventura';
  form.difficulty = 'moderado';
  form.durationHours = 4;
  form.priceUsd = 80;
  form.maxCapacity = 16;
  form.address = 'San José, Costa Rica';
  form.lat = 9.9333;
  form.lng = -84.0833;
  form.isActive = true;
  formError.value = '';
}

async function load(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    const data = await api.get<PaginatedTours>('/tours', { limit: 50 });
    tours.value = data.items;
  } catch (caught) {
    error.value = describe(caught, 'No pudimos cargar los tours.');
  } finally {
    loading.value = false;
  }
}

async function createTour(): Promise<void> {
  if (!canSave.value) {
    formError.value = 'Completa título, resumen, descripción y punto de encuentro.';
    return;
  }
  saving.value = true;
  formError.value = '';
  notice.value = '';
  try {
    const created = await api.post<Tour>('/tours', {
      title: form.title.trim(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      category: form.category,
      difficulty: form.difficulty,
      durationHours: Number(form.durationHours),
      priceUsd: Number(form.priceUsd),
      maxCapacity: Number(form.maxCapacity),
      meetingPoint: {
        address: form.address.trim(),
        lat: Number(form.lat),
        lng: Number(form.lng),
      },
      isActive: form.isActive,
    });
    tours.value.unshift(created);
    dialog.value = false;
    notice.value = `Tour "${created.title}" creado. Súbele imágenes cuando quieras.`;
    resetForm();
  } catch (caught) {
    formError.value = describe(caught, 'No pudimos crear el tour.');
  } finally {
    saving.value = false;
  }
}

async function uploadImage(tour: Tour, event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    return;
  }

  uploadingFor.value = tour._id;
  error.value = '';
  notice.value = '';
  try {
    const updated = await api.upload<Tour>(`/tours/${tour._id}/images`, file);
    replaceTour(updated);
    notice.value = `Imagen agregada a "${updated.title}".`;
  } catch (caught) {
    error.value = describe(caught, 'No pudimos subir la imagen.');
  } finally {
    uploadingFor.value = null;
    input.value = '';
  }
}

async function removeImage(tour: Tour, image: string): Promise<void> {
  const index = tour.images.indexOf(image);
  const publicId = index >= 0 ? tour.imagePublicIds?.[index] : undefined;

  removingImage.value = image;
  error.value = '';
  notice.value = '';
  try {
    const updated = await api.delete<Tour>(`/tours/${tour._id}/images`, {
      publicId,
      url: image,
    });
    replaceTour(updated);
    notice.value = `Imagen eliminada de "${updated.title}".`;
  } catch (caught) {
    error.value = describe(caught, 'No pudimos quitar la imagen.');
  } finally {
    removingImage.value = null;
  }
}

async function removeTour(tour: Tour): Promise<void> {
  const confirmed = window.confirm(
    `¿Eliminar "${tour.title}" y todas sus salidas? Esta acción no se puede deshacer.`,
  );
  if (!confirmed) {
    return;
  }

  removingTour.value = tour._id;
  error.value = '';
  notice.value = '';
  try {
    await api.delete(`/tours/${tour._id}`);
    tours.value = tours.value.filter((item) => item._id !== tour._id);
    notice.value = `Tour "${tour.title}" eliminado.`;
  } catch (caught) {
    error.value = describe(caught, 'No pudimos eliminar el tour.');
  } finally {
    removingTour.value = null;
  }
}

function openCreate(): void {
  resetForm();
  dialog.value = true;
}

onMounted(() => void load());
</script>

<template>
  <div>
    <section class="admin-hero">
      <v-container class="py-8 py-md-10">
        <div class="d-flex flex-column flex-sm-row align-sm-end justify-space-between ga-4">
          <div>
            <v-chip size="small" class="admin-chip mb-3" prepend-icon="mdi-shield-crown">
              Panel de administración
            </v-chip>
            <h1 class="text-h4 font-weight-bold text-white mb-1">Tours e imágenes</h1>
            <p class="text-body-2 admin-subtitle mb-0">
              Crea experiencias y administra sus fotos en Cloudinary.
            </p>
          </div>
          <v-btn color="secondary" size="large" prepend-icon="mdi-plus" @click="openCreate">
            Nuevo tour
          </v-btn>
        </div>
      </v-container>
    </section>

    <v-container class="py-8">
      <v-alert v-if="error" type="error" variant="tonal" class="mb-4" closable @click:close="error = ''">
        {{ error }}
      </v-alert>
      <v-alert
        v-if="notice"
        type="success"
        variant="tonal"
        class="mb-4"
        closable
        @click:close="notice = ''"
      >
        {{ notice }}
      </v-alert>

      <div v-if="loading" class="d-flex justify-center py-16">
        <v-progress-circular indeterminate color="primary" size="48" />
      </div>

      <v-alert v-else-if="!tours.length" type="info" variant="tonal">
        Todavía no hay tours publicados. Crea el primero con “Nuevo tour”.
      </v-alert>

      <v-row v-else>
        <v-col v-for="tour in tours" :key="tour._id" cols="12" md="6" lg="4">
          <v-card class="pa-4 h-100 d-flex flex-column admin-card">
            <div class="d-flex ga-3">
              <div
                class="admin-thumb rounded-lg"
                :style="photoBackground(tour.images[0] ?? CATEGORY_IMAGE[tour.category])"
              />
              <div class="flex-grow-1 min-width-0">
                <div class="font-weight-bold text-body-1">{{ tour.title }}</div>
                <div class="text-caption text-medium-emphasis">
                  {{ CATEGORY_LABELS[tour.category] }} · ${{ tour.priceUsd }} ·
                  {{ tour.durationHours }} h
                </div>
                <v-chip
                  :color="tour.isActive ? 'success' : 'warning'"
                  size="x-small"
                  variant="flat"
                  class="mt-1"
                >
                  {{ tour.isActive ? 'Publicado' : 'Borrador' }}
                </v-chip>
              </div>
            </div>

            <v-divider class="my-3" />

            <div class="d-flex flex-wrap ga-2 mb-3">
              <div
                v-for="image in tour.images"
                :key="image"
                class="image-tile rounded-lg"
                :style="photoBackground(image)"
              >
                <v-btn
                  icon="mdi-close"
                  size="x-small"
                  color="error"
                  variant="flat"
                  class="remove-image"
                  :loading="removingImage === image"
                  aria-label="Quitar imagen"
                  @click="removeImage(tour, image)"
                />
              </div>
              <div v-if="!tour.images.length" class="text-caption text-medium-emphasis">
                Sin fotos propias: se usa la imagen de categoría como respaldo.
              </div>
            </div>

            <div class="d-flex align-center ga-2 mt-auto">
              <v-btn
                tag="label"
                size="small"
                color="primary"
                variant="tonal"
                prepend-icon="mdi-cloud-upload"
                :loading="uploadingFor === tour._id"
              >
                Subir imagen
                <input
                  type="file"
                  accept="image/*"
                  class="d-none"
                  @change="uploadImage(tour, $event)"
                />
              </v-btn>
              <v-spacer />
              <v-btn
                size="small"
                variant="text"
                color="error"
                icon="mdi-trash-can-outline"
                :loading="removingTour === tour._id"
                aria-label="Eliminar tour"
                @click="removeTour(tour)"
              />
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <v-dialog v-model="dialog" max-width="760" scrollable>
      <v-card>
        <v-card-title class="pt-5 px-6">Crear un tour</v-card-title>
        <v-card-text class="px-6">
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">
            {{ formError }}
          </v-alert>

          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.title"
                label="Título"
                variant="outlined"
                density="comfortable"
                counter="120"
                maxlength="120"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.summary"
                label="Resumen corto"
                variant="outlined"
                density="comfortable"
                counter="220"
                maxlength="220"
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                label="Descripción"
                variant="outlined"
                rows="3"
                auto-grow
                counter="4000"
                maxlength="4000"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.category"
                :items="categories"
                label="Categoría"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.difficulty"
                :items="difficulties"
                label="Dificultad"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model.number="form.durationHours"
                type="number"
                label="Duración (h)"
                min="1"
                max="48"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model.number="form.priceUsd"
                type="number"
                label="Precio (USD)"
                min="1"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model.number="form.maxCapacity"
                type="number"
                label="Cupo máximo"
                min="1"
                max="200"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.address"
                label="Punto de encuentro"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model.number="form.lat"
                type="number"
                label="Latitud"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model.number="form.lng"
                type="number"
                label="Longitud"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="4" class="d-flex align-center">
              <v-switch v-model="form.isActive" label="Publicado" color="primary" hide-details />
            </v-col>
          </v-row>

          <v-alert type="info" variant="tonal" density="compact" class="mt-2">
            Las fotos se suben después de crear el tour, desde su tarjeta.
          </v-alert>
        </v-card-text>
        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="saving" :disabled="!canSave" @click="createTour">
            Crear tour
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.admin-hero {
  color: #fff;
  background:
    linear-gradient(100deg, rgba(5, 43, 30, 0.95) 0%, rgba(11, 107, 75, 0.82) 60%, rgba(234, 179, 8, 0.35) 100%),
    url('/playa_costarica_3.jpg') center / cover no-repeat;
}
.admin-chip {
  background: rgba(255, 255, 255, 0.18) !important;
  color: #fff !important;
}
.admin-subtitle {
  color: rgba(255, 255, 255, 0.86);
}
.admin-card {
  border: 1px solid rgba(11, 107, 75, 0.12);
}
.admin-thumb {
  width: 76px;
  height: 64px;
  flex: 0 0 76px;
}
.image-tile {
  position: relative;
  width: 84px;
  height: 64px;
  overflow: hidden;
}
.remove-image {
  position: absolute;
  top: 2px;
  right: 2px;
}
.min-width-0 {
  min-width: 0;
}
</style>
