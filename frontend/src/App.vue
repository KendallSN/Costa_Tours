<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

/**
 * Attractive shortcuts into the catalog, one per category. They carry the
 * `category` filter so each button lands on a pre-filtered tours list. Each
 * icon ships in white (default) and black (hover) variants.
 */
const highlights = [
  {
    label: 'Sol y playa',
    to: { path: '/tours', query: { category: 'playa' } },
    iconWhite: '/NavBar_icons/beach_white_icon.svg',
    iconBlack: '/NavBar_icons/beach_black_icon.svg',
    tone: 'playa',
  },
  {
    label: 'Aventura',
    to: { path: '/tours', query: { category: 'aventura' } },
    iconWhite: '/NavBar_icons/adventure_white_icon.svg',
    iconBlack: '/NavBar_icons/adventure_black_icon.svg',
    tone: 'aventura',
  },
  {
    label: 'Naturaleza',
    to: { path: '/tours', query: { category: 'naturaleza' } },
    iconWhite: '/NavBar_icons/nature_white_icon.svg',
    iconBlack: '/NavBar_icons/nature_black_icon.svg',
    tone: 'naturaleza',
  },
  {
    label: 'Cultura',
    to: { path: '/tours', query: { category: 'cultura' } },
    iconWhite: '/NavBar_icons/culture_white_icon.svg',
    iconBlack: '/NavBar_icons/culture_black_icon.svg',
    tone: 'cultura',
  },
];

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

function acknowledgeSessionExpired(): void {
  auth.dismissSessionExpired();
  router.replace({ name: 'login' });
}
</script>

<template>
  <v-app>
    <div class="app-backdrop" aria-hidden="true" />

    <div class="demo-banner text-center py-1 text-caption font-weight-medium">
      SITIO DE DEMOSTRACIÓN · Pagos simulados · Tarjeta de prueba 4242 4242 4242 4242
    </div>

    <v-app-bar flat color="surface" border="b" class="px-md-6 app-bar">
      <v-app-bar-title>
        <router-link to="/" class="brand d-flex align-center ga-2 text-decoration-none">
          <img src="/Tucan_icon.png" alt="Pura Vida Tours" class="brand-logo" />
          <span class="brand-name text-primary font-weight-bold">Pura Vida Tours</span>
        </router-link>
      </v-app-bar-title>

      <template #append>
        <div class="nav-highlights d-none d-lg-flex align-center ga-2 me-2">
          <v-btn
            v-for="item in highlights"
            :key="item.label"
            :to="item.to"
            variant="flat"
            class="nav-pill"
            :class="`nav-pill--${item.tone}`"
          >
            <span class="nav-pill__inner">
              <img :src="item.iconWhite" alt="" class="nav-pill__icon nav-pill__icon--white" />
              <img :src="item.iconBlack" alt="" class="nav-pill__icon nav-pill__icon--black" />
              <span class="nav-pill__label">{{ item.label }}</span>
            </span>
          </v-btn>
        </div>

        <v-btn
          to="/tours"
          variant="outlined"
          color="primary"
          class="nav-action d-none d-sm-inline-flex"
        >
          Ver todos
        </v-btn>

        <template v-if="auth.isAuthenticated">
          <v-btn
            to="/mis-reservas"
            variant="outlined"
            color="primary"
            class="nav-action d-none d-sm-inline-flex"
          >
            Mis reservas
          </v-btn>
          <v-btn
            v-if="auth.isAdmin"
            to="/admin"
            variant="outlined"
            color="primary"
            class="nav-action d-none d-sm-inline-flex"
          >
            Admin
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
              <v-list-item
                v-if="auth.isAdmin"
                to="/admin"
                prepend-icon="mdi-shield-crown"
                title="Administrar tours"
              />
              <v-list-item prepend-icon="mdi-logout" title="Cerrar sesión" @click="logout" />
            </v-list>
          </v-menu>
        </template>

        <v-btn
          v-else
          to="/ingresar"
          color="primary"
          variant="outlined"
          class="nav-action ms-2"
        >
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

    <v-footer class="footer py-8 mt-8">
      <v-container>
        <div class="d-flex flex-column flex-sm-row align-center justify-space-between ga-3">
          <div class="d-flex align-center ga-2">
            <span class="brand-leaf">🌴</span>
            <span class="text-body-2 font-weight-medium">
              © {{ new Date().getFullYear() }} Pura Vida Tours · Costa Rica
            </span>
          </div>
          <div class="text-caption text-center footer__note">
            Proyecto de demostración. Reservas, pagos y correos simulados. Sin cargos reales.
          </div>
        </div>
      </v-container>
    </v-footer>

    <v-dialog :model-value="auth.sessionExpired" persistent max-width="420">
      <v-card>
        <v-card-title>Tiempo de sesión agotado</v-card-title>
        <v-card-text>Tu sesión ha vencido. Inicia sesión nuevamente para continuar.</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn color="primary" @click="acknowledgeSessionExpired">Aceptar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<style scoped>
.app-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: url('/playa_costarica_2.jpg') center / cover no-repeat;
  opacity: 0.09;
}
.v-main {
  background: transparent !important;
  /* The banner and app bar are in normal flow (position: relative), so the
     layout's reserved top padding would only add a gap above the first page. */
  padding-top: 0 !important;
}
.demo-banner {
  position: relative;
  z-index: 2;
  background: linear-gradient(90deg, #0b3f2e 0%, #0b6b4b 55%, #c99a06 100%);
  color: #fff;
  letter-spacing: 0.04em;
}
.app-bar {
  position: relative;
  z-index: 2;
  backdrop-filter: blur(6px);
}
.brand-leaf {
  font-size: 1.4rem;
}
.brand-logo {
  width: 40px;
  height: 40px;
  object-fit: contain;
  flex: 0 0 40px;
}
.brand-name {
  font-size: 1.2rem;
  letter-spacing: 0.01em;
  line-height: 1;
}
.nav-pill {
  height: 48px !important;
  min-width: 132px;
  padding: 0 16px !important;
  border-radius: 10px !important;
  color: #ffffff !important;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-transform: none;
  box-shadow: 0 4px 12px rgba(11, 63, 46, 0.16);
  transition:
    transform 0.18s ease,
    color 0.18s ease;
}
.nav-pill:hover {
  transform: translateY(-1px);
  background: #eab308 !important;
  color: #0b3f2e !important;
}
.nav-pill__inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.nav-pill__icon {
  width: 26px;
  height: 26px;
  object-fit: contain;
  flex: 0 0 26px;
}
.nav-pill__icon--black {
  display: none;
}
.nav-pill:hover .nav-pill__icon--white {
  display: none;
}
.nav-pill:hover .nav-pill__icon--black {
  display: inline-block;
}
.nav-pill__label {
  white-space: nowrap;
}
/* Solid (no gradient) green fills; hover turns them yellow. */
.nav-pill--playa {
  background: #16a34a !important;
}
.nav-pill--aventura {
  background: #15803d !important;
}
.nav-pill--naturaleza {
  background: #0b6b4b !important;
}
.nav-pill--cultura {
  background: #166534 !important;
}
/* Account/utility actions: outlined, same palette, clearly not category fills. */
.nav-action {
  text-transform: none;
  font-weight: 600;
  letter-spacing: 0.01em;
  border-radius: 10px !important;
  transition:
    background-color 0.18s ease,
    color 0.18s ease,
    border-color 0.18s ease;
}
.nav-action:hover {
  background: #eab308 !important;
  color: #0b3f2e !important;
  border-color: #eab308 !important;
}
.footer {
  position: relative;
  color: #f4f8ec;
  background:
    linear-gradient(180deg, rgba(5, 40, 28, 0.94), rgba(5, 40, 28, 0.99)),
    url('/playa_costarica_6.jpg') center / cover no-repeat;
}
.footer__note {
  color: rgba(244, 248, 236, 0.72);
}
.cursor-pointer {
  cursor: pointer;
}
</style>
