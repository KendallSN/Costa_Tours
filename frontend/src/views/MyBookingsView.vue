<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { api, ApiError } from '@/services/http';
import type { Booking } from '@/types';

const bookings = ref<Booking[]>([]);
const loading = ref(true);
const error = ref('');
const cancelling = ref<string | null>(null);

const statusColor: Record<Booking['status'], string> = {
  pendiente: 'warning',
  confirmada: 'success',
  completada: 'info',
  cancelada: 'error',
};

function formatDate(value?: string | null): string {
  if (!value) {
    return '';
  }
  return new Date(value).toLocaleDateString('es-CR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

async function load(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    bookings.value = await api.get<Booking[]>('/bookings/me');
  } catch (caught) {
    error.value = caught instanceof ApiError ? caught.message : 'No pudimos cargar tus reservas.';
  } finally {
    loading.value = false;
  }
}

async function cancel(booking: Booking): Promise<void> {
  cancelling.value = booking.id;
  error.value = '';
  try {
    const updated = await api.post<Booking>(`/bookings/${booking.id}/cancel`);
    const index = bookings.value.findIndex((item) => item.id === booking.id);
    if (index >= 0) {
      bookings.value[index] = updated;
    }
  } catch (caught) {
    error.value = caught instanceof ApiError ? caught.message : 'No pudimos cancelar la reserva.';
  } finally {
    cancelling.value = null;
  }
}

onMounted(() => void load());
</script>

<template>
  <v-container class="py-8">
    <h1 class="text-h4 font-weight-bold mb-1">Mis reservas</h1>
    <p class="text-body-2 text-medium-emphasis mb-6">Historial de tus reservas de demostración.</p>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>

    <div v-if="loading" class="d-flex justify-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <v-card v-else-if="!bookings.length" class="pa-10 text-center">
      <div class="text-h6 font-weight-bold mb-2">Aún no tienes reservas</div>
      <p class="text-medium-emphasis mb-4">Explora los tours y vive tu primera aventura.</p>
      <v-btn to="/tours" color="primary">Ver tours</v-btn>
    </v-card>

    <v-row v-else>
      <v-col v-for="booking in bookings" :key="booking.id" cols="12" md="6">
        <v-card class="h-100">
          <v-card-item>
            <div class="d-flex align-center justify-space-between">
              <v-card-title class="text-subtitle-1 font-weight-bold">
                {{ booking.tour?.title ?? 'Tour' }}
              </v-card-title>
              <v-chip :color="statusColor[booking.status]" size="small" variant="flat" class="text-capitalize">
                {{ booking.status }}
              </v-chip>
            </div>
            <v-card-subtitle>
              {{ formatDate(booking.departure?.date) }} · {{ booking.guests }} personas
            </v-card-subtitle>
          </v-card-item>
          <v-card-text>
            <div class="d-flex align-center justify-space-between mb-2">
              <span class="text-caption text-medium-emphasis">Código</span>
              <span class="font-weight-bold letter-spaced">{{ booking.code }}</span>
            </div>
            <div class="d-flex align-center justify-space-between">
              <span class="text-caption text-medium-emphasis">Total</span>
              <span class="text-h6 text-primary font-weight-bold">${{ booking.totalUsd }}</span>
            </div>
          </v-card-text>
          <v-card-actions class="px-4 pb-4">
            <v-btn
              :to="`/reserva/${booking.code}`"
              variant="text"
              color="primary"
              size="small"
            >
              Ver detalle
            </v-btn>
            <v-spacer />
            <v-btn
              v-if="booking.status !== 'cancelada' && booking.status !== 'completada'"
              variant="text"
              color="error"
              size="small"
              :loading="cancelling === booking.id"
              @click="cancel(booking)"
            >
              Cancelar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.letter-spaced {
  letter-spacing: 0.06em;
}
</style>
