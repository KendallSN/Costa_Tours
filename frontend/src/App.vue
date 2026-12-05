<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

const userInitials = computed(() => {
  const name = auth.user?.name ?? '';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
});

function logout(): void {
  auth.logout();
  router.push({ name: 'home' });
}
</script>

<template>
  <v-app>
    <div class="demo-banner text-center py-1 text-caption font-weight-medium">
      SITIO DE DEMOSTRACIÓN · Pagos simulados · Tarjeta de prueba 4242 4242 4242 4242
    </div>

    <v-app-bar flat color="surface" border="b" class="px-md-6">
      <v-app-bar-title>
        <router-link to="/" class="brand d-flex align-center ga-2 text-decoration-none">
          <span class="brand-leaf">🌴</span>
          <span class="text-primary font-weight-bold">Pura Vida Tours</span>
        </router-link>
      </v-app-bar-title>

      <template #append>
        <v-btn to="/tours" variant="text" color="primary" class="d-none d-sm-inline-flex">
          Tours
        </v-btn>

        <template v-if="auth.isAuthenticated">
          <v-btn to="/mis-reservas" variant="text" color="primary" class="d-none d-sm-inline-flex">
            Mis reservas
          </v-btn>
          <v-menu>
            <template #activator="{ props }">
              <v-avatar v-bind="props" color="primary" size="36" class="ms-2 cursor-pointer">
                <span class="text-white text-caption font-weight-bold">{{ userInitials || 'PV' }}</span>
              </v-avatar>
            </template>
            <v-list density="compact" min-width="200">
              <v-list-item :title="auth.user?.name" :subtitle="auth.user?.email" />
              <v-divider />
              <v-list-item to="/mis-reservas" prepend-icon="mdi-ticket" title="Mis reservas" />
              <v-list-item prepend-icon="mdi-logout" title="Cerrar sesión" @click="logout" />
            </v-list>
          </v-menu>
        </template>

        <v-btn v-else to="/ingresar" color="primary" variant="flat" class="ms-2">
          Ingresar
        </v-btn>
      </template>
    </v-app-bar>

    <v-main>
      <router-view v-slot="{ Component }">
        <v-fade-transition mode="out-in">
          <component :is="Component" :key="$route.fullPath" />
        </v-fade-transition>
      </router-view>
    </v-main>

    <v-footer class="footer py-6 mt-8" border="t">
      <v-container>
        <div class="d-flex flex-column flex-sm-row align-center justify-space-between ga-3">
          <div class="text-body-2 text-medium-emphasis">
            © {{ new Date().getFullYear() }} Pura Vida Tours · Costa Rica
          </div>
          <div class="text-caption text-medium-emphasis text-center">
            Proyecto de demostración. Reservas, pagos y correos simulados. Sin cargos reales.
          </div>
        </div>
      </v-container>
    </v-footer>
  </v-app>
</template>

<style scoped>
.demo-banner {
  background: linear-gradient(90deg, #0f766e, #0ea5e9);
  color: #fff;
  letter-spacing: 0.04em;
}
.brand-leaf {
  font-size: 1.4rem;
}
.cursor-pointer {
  cursor: pointer;
}
</style>
