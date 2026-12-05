import { ref } from 'vue';
import { defineStore } from 'pinia';

export const useAppStore = defineStore('app', () => {
  const isBootstrapped = ref(false);
  const bootstrappedAt = ref<Date | null>(null);

  function markBootstrapped(): void {
    isBootstrapped.value = true;
    bootstrappedAt.value = new Date();
  }

  return { isBootstrapped, bootstrappedAt, markBootstrapped };
});
