<script setup lang="ts">
import { computed, ref } from 'vue';
import { useLastBookingStore } from '@/stores/booking';
import { api, ApiError } from '@/services/http';
import type { Booking } from '@/types';

const props = defineProps<{ code: string }>();
const lastBooking = useLastBookingStore();

const booking = ref<Booking | null>(
  lastBooking.booking?.code === props.code ? lastBooking.booking : null,
);
const email = ref('');
const loading = ref(false);
const error = ref('');

const isConfirmed = computed(() => booking.value?.status !== 'cancelada');

function formatDate(value?: string | null): string {
  if (!value) {
    return '';
  }
  return new Date(value).toLocaleDateString('es-CR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

async function lookup(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    booking.value = await api.get<Booking>('/bookings/lookup', {
      code: props.code,
      email: email.value,
    });
  } catch (caught) {
    error.value =
      caught instanceof ApiError ? caught.message : 'No encontramos esa reserva.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <v-container class="pt-14 pb-8" max-width="760">
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>

    <v-card
      v-if="booking"
      class="pa-6 text-center mx-auto confirm-card"
      :style="{ borderTopColor: isConfirmed ? '#15803d' : '#c2410c' }"
    >
      <v-avatar :color="isConfirmed ? 'success' : 'warning'" size="72" class="mb-4">
        <v-icon :icon="isConfirmed ? 'mdi-check' : 'mdi-close'" size="40" color="white" />
      </v-avatar>
      <h1
        class="text-h5 font-weight-bold mb-1"
        :class="isConfirmed ? 'text-primary' : 'text-warning'"
      >
        {{ isConfirmed ? '¡Reserva confirmada!' : 'Reserva cancelada' }}
      </h1>
      <p class="text-medium-emphasis mb-6">
        Guarda tu código para consultar la reserva cuando quieras.
      </p>

      <v-sheet
        class="d-inline-flex align-center ga-2 px-6 py-3 rounded-lg bg-primary text-white mb-6 code-sheet"
      >
        <span class="text-caption">Código</span>
        <span class="text-h5 font-weight-bold letter-spaced">{{ booking.code }}</span>
      </v-sheet>

      <v-table density="comfortable" class="text-start mb-4">
        <tbody>
          <tr>
            <td class="text-medium-emphasis">Tour</td>
            <td class="text-end font-weight-bold">{{ booking.tour?.title }}</td>
          </tr>
          <tr>
            <td class="text-medium-emphasis">Fecha</td>
            <td class="text-end">{{ formatDate(booking.departure?.date) }}</td>
          </tr>
          <tr>
            <td class="text-medium-emphasis">Personas</td>
            <td class="text-end">{{ booking.guests }}</td>
          </tr>
          <tr>
            <td class="text-medium-emphasis">Total</td>
            <td class="text-end font-weight-bold summary-total">${{ booking.totalUsd }}</td>
          </tr>
          <tr>
            <td class="text-medium-emphasis">Estado</td>
            <td class="text-end">
              <v-chip
                :color="isConfirmed ? 'success' : 'warning'"
                size="small"
                variant="flat"
                class="text-capitalize"
              >
                {{ booking.status }}
              </v-chip>
            </td>
          </tr>
        </tbody>
      </v-table>

      <v-alert type="warning" variant="tonal" density="compact" class="text-start">
        Pago simulado con la tarjeta •••• {{ booking.payment.last4 }}. No se realizó ningún cargo.
      </v-alert>

      <div class="d-flex flex-wrap justify-center ga-3 mt-6">
        <v-btn to="/tours" color="primary" variant="flat">Explorar más tours</v-btn>
        <v-btn to="/mis-reservas" variant="outlined" color="warning">Mis reservas</v-btn>
      </div>
    </v-card>

    <v-card v-else class="pa-6 mx-auto" max-width="480">
      <h1 class="text-h6 font-weight-bold mb-2 text-primary">Consultar reserva</h1>
      <p class="text-body-2 text-medium-emphasis mb-4">
        Ingresa el correo con el que hiciste la reserva <strong>{{ code }}</strong>.
      </p>
      <v-text-field
        v-model="email"
        label="Correo electrónico"
        type="email"
        variant="outlined"
        density="comfortable"
        prepend-inner-icon="mdi-email"
        class="mb-2"
      />
      <v-btn color="primary" block :loading="loading" @click="lookup">Consultar</v-btn>
    </v-card>
  </v-container>
</template>

<style scoped>
.letter-spaced {
  letter-spacing: 0.08em;
}
.confirm-card {
  max-width: 640px;
  border-top: 4px solid;
}
.code-sheet {
  border: 2px solid #eab308;
}
.summary-total {
  color: #c2410c;
}
</style>
