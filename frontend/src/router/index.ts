import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/tours',
      name: 'tours',
      component: () => import('@/views/ToursView.vue'),
    },
    {
      path: '/tours/:slug',
      name: 'tour-detail',
      component: () => import('@/views/TourDetailView.vue'),
      props: true,
    },
    {
      path: '/reservar/:slug',
      name: 'booking',
      component: () => import('@/views/BookingView.vue'),
      props: true,
      meta: { requiresAuth: true },
    },
    {
      path: '/reserva/:code',
      name: 'booking-confirmation',
      component: () => import('@/views/ConfirmationView.vue'),
      props: true,
    },
    {
      path: '/mis-reservas',
      name: 'my-bookings',
      component: () => import('@/views/MyBookingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/admin',
      name: 'admin-tours',
      component: () => import('@/views/AdminToursView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/ingresar',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/404',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'not-found' },
    },
  ],
  scrollBehavior() {
    return { top: 0 };
  },
});

router.beforeEach((to) => {
  if (to.meta.requiresAuth) {
    const auth = useAuthStore();
    if (!auth.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } };
    }
  }
  if (to.meta.requiresAdmin) {
    const auth = useAuthStore();
    if (!auth.isAdmin) {
      return { name: 'home' };
    }
  }
  return true;
});

export default router;
