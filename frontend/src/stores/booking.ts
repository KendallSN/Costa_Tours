import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { Booking } from '@/types';

/** Holds the booking just created so the confirmation page can render it. */
export const useLastBookingStore = defineStore('last-booking', () => {
  const booking = ref<Booking | null>(null);
  function set(value: Booking): void {
    booking.value = value;
  }
  return { booking, set };
});
