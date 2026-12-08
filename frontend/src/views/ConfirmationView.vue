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

const isConfirmed = computed(
  () => Boolean(booking.value) && booking.value?.status !== 'cancelada',
);

const copied = ref(false);

async function copyCode(): Promise<void> {
  if (!booking.value) {
    return;
  }
  try {
    await navigator.clipboard.writeText(booking.value.code);
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    copied.value = false;
  }
}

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
      <v-avatar
        :color="isConfirmed ? 'success' : 'warning'"
        size="72"
        class="mb-4"
        :class="{ 'confirm-avatar': isConfirmed }"
      >
        <v-icon
          :icon="isConfirmed ? 'mdi-check-circle' : 'mdi-close'"
          size="40"
          color="white"
          :class="{ 'confirm-icon': isConfirmed }"
        />
      </v-avatar>
      <h1
        class="text-h5 font-weight-bold mb-1"
        :class="isConfirmed ? 'text-primary' : 'text-warning'"
      >
        {{ isConfirmed ? '¡Reserva confirmada!' : 'Reserva cancelada' }}
      </h1>
      <p class="confirm-subtitle mb-6">
        Guarda tu código para consultar la reserva cuando quieras.
      </p>

      <div class="d-flex flex-column align-center mb-6">
        <v-sheet
          class="d-inline-flex align-center ga-2 px-6 py-3 rounded-lg bg-primary text-white code-sheet"
        >
          <span class="text-caption">Código</span>
          <span class="text-h5 font-weight-bold letter-spaced">{{ booking.code }}</span>
        </v-sheet>
        <v-btn
          class="mt-3 copy-btn"
          :color="copied ? 'success' : 'warning'"
          :variant="copied ? 'flat' : 'outlined'"
          :prepend-icon="copied ? 'mdi-check' : 'mdi-content-copy'"
          size="small"
          @click="copyCode"
        >
          {{ copied ? 'Código copiado' : 'Copiar código' }}
        </v-btn>
      </div>

      <v-table density="comfortable" class="text-start mb-4 confirm-table">
        <tbody>
          <tr class="confirm-row">
            <td class="detail-label">Tour</td>
            <td class="text-end detail-value">{{ booking.tour?.title }}</td>
          </tr>
          <tr class="confirm-row">
            <td class="detail-label">Fecha</td>
            <td class="text-end detail-value">{{ formatDate(booking.departure?.date) }}</td>
          </tr>
          <tr class="confirm-row">
            <td class="detail-label">Personas</td>
            <td class="text-end detail-value">{{ booking.guests }}</td>
          </tr>
          <tr class="confirm-row">
            <td class="detail-label">Total</td>
            <td class="text-end detail-value summary-total">${{ booking.totalUsd }}</td>
          </tr>
          <tr class="confirm-row">
            <td class="detail-label">Estado</td>
            <td class="text-end">
              <v-chip
                :color="isConfirmed ? 'success' : 'warning'"
                size="small"
                variant="flat"
                class="text-capitalize font-weight-bold"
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
        <v-btn to="/tours" color="primary" variant="flat" class="action-btn">
          Explorar más tours
        </v-btn>
        <v-btn to="/mis-reservas" variant="outlined" color="warning" class="action-btn">
          Mis reservas
        </v-btn>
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
.confirm-subtitle {
  color: #1f2937;
  font-size: 1rem;
  font-weight: 500;
}
.confirm-icon {
  animation: check-pop 3.6s ease-in-out infinite;
  transform-origin: center;
}
@keyframes check-pop {
  0%,
  72%,
  100% {
    transform: scale(1) rotate(0deg);
  }
  8% {
    transform: scale(1.28) rotate(-10deg);
  }
  24% {
    transform: scale(1.28) rotate(360deg);
  }
  36% {
    transform: scale(1) rotate(360deg);
  }
}
.code-sheet {
  border: 2px solid #eab308;
}
.copy-btn {
  text-transform: none;
  font-weight: 700;
  transition:
    background-color 0.18s ease,
    color 0.18s ease,
    border-color 0.18s ease;
}
.copy-btn:hover {
  background: #eab308 !important;
  color: #0b3f2e !important;
  border-color: #eab308 !important;
}
.confirm-table {
  border-top: 1px solid rgba(11, 107, 75, 0.12);
}
.detail-label {
  color: #374151;
  font-weight: 600;
  font-size: 0.92rem;
}
.detail-value {
  color: #111827;
  font-weight: 700;
  font-size: 1rem;
}
.confirm-row {
  transition: background-color 0.18s ease;
}
.confirm-row:hover {
  background: rgba(234, 179, 8, 0.1);
}
.summary-total {
  color: #c2410c;
  font-size: 1.1rem;
}
.action-btn {
  text-transform: none;
  font-weight: 700;
  transition:
    background-color 0.18s ease,
    color 0.18s ease,
    border-color 0.18s ease;
}
.action-btn.v-btn--variant-flat:hover {
  background: #eab308 !important;
  color: #0b3f2e !important;
}
.action-btn.v-btn--variant-outlined:hover {
  background: #eab308 !important;
  color: #0b3f2e !important;
  border-color: #eab308 !important;
}
</style>
