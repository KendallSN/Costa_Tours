<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api, ApiError } from '@/services/http';
import { useAuthStore } from '@/stores/auth';
import { useLastBookingStore } from '@/stores/booking';
import {
  CATEGORY_EMOJI,
  CATEGORY_GRADIENT,
  CATEGORY_LABELS,
  type Booking,
  type Departure,
  type Tour,
} from '@/types';

const props = defineProps<{ slug: string }>();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const lastBooking = useLastBookingStore();

const tour = ref<Tour | null>(null);
const departures = ref<Departure[]>([]);
const loading = ref(true);
const submitting = ref(false);
const error = ref('');

const form = reactive({
  departureId: '',
  guests: Number(route.query.guests) || 2,
  contactEmail: auth.user?.email ?? '',
  cardLast4: '4242',
  travelers: [] as string[],
});

const selected = computed(() =>
  departures.value.find((departure) => departure.id === form.departureId),
);
const total = computed(() => (tour.value ? tour.value.priceUsd * form.guests : 0));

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

function syncTravelers(): void {
  const size = Math.max(1, Math.min(form.guests, 20));
  form.travelers = Array.from({ length: size }, (_, index) => form.travelers[index] ?? '');
}

async function load(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    tour.value = await api.get<Tour>(`/tours/${props.slug}`);
    departures.value = await api.get<Departure[]>(`/tours/${tour.value._id}/departures`);
    form.departureId =
      (route.query.departureId as string) ||
      departures.value.find((departure) => departure.available > 0)?.id ||
      '';
    syncTravelers();
  } catch {
    error.value = 'No pudimos cargar el tour.';
  } finally {
    loading.value = false;
  }
}

async function submit(): Promise<void> {
  if (!tour.value || !form.departureId) {
    error.value = 'Elige una fecha disponible.';
    return;
  }
  submitting.value = true;
  error.value = '';
  try {
    const travelers = form.travelers
      .filter((name) => name.trim().length > 0)
      .map((fullName) => ({ fullName: fullName.trim() }));

    const booking = await api.post<Booking>('/bookings', {
      tourId: tour.value._id,
      departureId: form.departureId,
      guests: form.guests,
      contactEmail: form.contactEmail,
      paymentLast4: form.cardLast4,
      travelers: travelers.length === form.guests ? travelers : undefined,
    });

    lastBooking.set(booking);
    router.push({ name: 'booking-confirmation', params: { code: booking.code } });  } catch (caught) {
    error.value = caught instanceof ApiError ? caught.message : 'No pudimos crear la reserva.';
  } finally {
    submitting.value = false;
  }
}

onMounted(() => void load());
</script>

<template>
  <v-container class="pt-14 pb-6">
    <v-btn variant="text" prepend-icon="mdi-arrow-left" :to="`/tours/${slug}`" class="mb-4 font-weight-bold">
      Volver al tour
    </v-btn>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>

    <div v-if="loading" class="d-flex justify-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <v-row v-else-if="tour">
      <v-col cols="12" md="7">
        <h1 class="text-h5 font-weight-bold mb-4 booking-title">Confirmar reserva</h1>

        <v-card class="pa-2 mb-4" variant="outlined">
          <div class="d-flex align-center ga-4 pa-2">
            <div
              class="mini-badge rounded-lg d-flex align-center justify-center"
              :style="{ background: CATEGORY_GRADIENT[tour.category] }"
            >
              {{ CATEGORY_EMOJI[tour.category] }}
            </div>
            <div>
              <div class="font-weight-bold">{{ tour.title }}</div>
              <div class="text-body-2 text-medium-emphasis">
                {{ CATEGORY_LABELS[tour.category] }} · {{ tour.durationHours }} h
              </div>
            </div>
          </div>
        </v-card>

        <v-card class="pa-4 mb-4">
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.departureId"
                :items="departureItems"
                label="Fecha de salida"
                variant="outlined"
                density="comfortable"
                no-data-text="No hay fechas disponibles"
                hide-details
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="form.guests"
                type="number"
                label="Personas"
                variant="outlined"
                density="comfortable"
                :min="1"
                :max="selected?.available ?? 20"
                hide-details
                @update:model-value="syncTravelers"
              />
            </v-col>
          </v-row>
        </v-card>

        <v-card class="pa-4 mb-4">
          <div class="font-weight-bold mb-2 text-primary">Datos de contacto</div>
          <v-text-field
            v-model="form.contactEmail"
            label="Correo electrónico"
            type="email"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-email"
            hide-details
          />

          <div class="font-weight-bold mt-4 mb-2 text-primary">Viajeros</div>
          <v-text-field
            v-for="(_, index) in form.travelers"
            :key="index"
            v-model="form.travelers[index]"
            :label="`Nombre de la persona ${index + 1}`"
            variant="outlined"
            density="comfortable"
            class="mb-2"
            hide-details
          />
        </v-card>

        <v-card class="pa-4">
          <div class="font-weight-bold mb-2 text-primary">Pago simulado</div>
          <v-alert type="warning" variant="tonal" density="compact" class="mb-3">
            Solo se acepta la tarjeta de prueba terminada en <strong>4242</strong>.
          </v-alert>
          <v-text-field
            v-model="form.cardLast4"
            label="Últimos 4 dígitos"
            variant="outlined"
            density="comfortable"
            maxlength="4"
            prepend-inner-icon="mdi-credit-card"
            hide-details
          />
        </v-card>
      </v-col>

      <v-col cols="12" md="5">
        <v-card class="pa-4 sticky-card summary-card" elevation="3">
          <div class="text-h6 font-weight-bold mb-3 text-primary">Resumen</div>
          <div class="d-flex justify-space-between text-body-2 mb-2">
            <span class="text-medium-emphasis">Precio por persona</span>
            <span>${{ tour.priceUsd }}</span>
          </div>
          <div class="d-flex justify-space-between text-body-2 mb-2">
            <span class="text-medium-emphasis">Personas</span>
            <span>{{ form.guests }}</span>
          </div>
          <div v-if="selected" class="d-flex justify-space-between text-body-2 mb-2">
            <span class="text-medium-emphasis">Fecha</span>
            <span>{{ formatDate(selected.date) }}</span>
          </div>
          <v-divider class="my-3" />
          <div class="d-flex justify-space-between text-h6 font-weight-bold mb-4">
            <span>Total</span>
            <span class="summary-total">${{ total }}</span>
          </div>
          <v-btn
            color="primary"
            block
            size="large"
            :loading="submitting"
            :disabled="!form.departureId || !form.contactEmail"
            @click="submit"
          >
            Confirmar y reservar
          </v-btn>
          <p class="text-caption text-medium-emphasis text-center mt-3 mb-0">
            Pago de demostración. No se cobra dinero real.
          </p>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.mini-badge {
  width: 56px;
  height: 56px;
  font-size: 1.8rem;
}
.sticky-card {
  position: sticky;
  top: 88px;
}
.booking-title {
  color: #0b6b4b;
}
.booking-title::after {
  content: '';
  display: block;
  width: 56px;
  height: 4px;
  margin-top: 8px;
  border-radius: 2px;
  background: #eab308;
}
.summary-card {
  border-top: 4px solid #eab308;
}
.summary-total {
  color: #c2410c;
}
</style>
