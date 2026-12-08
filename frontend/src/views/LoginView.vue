<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { ApiError } from '@/services/http';
import {
  DESTINATION_IMAGES,
  PANEL_OVERLAY,
  photoBackground,
} from '@/theme/destinations';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const panelStyle = photoBackground(DESTINATION_IMAGES.palmCoast, PANEL_OVERLAY);

const tab = ref<'login' | 'register'>('login');
const loading = ref(false);
const error = ref('');

const loginForm = reactive({ email: '', password: '' });
const registerForm = reactive({ name: '', email: '', password: '' });

function afterLogin(): void {
  const redirect = route.query.redirect;
  router.push(typeof redirect === 'string' ? redirect : { name: 'home' });
}

async function submitLogin(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    await auth.login(loginForm.email, loginForm.password);
    afterLogin();
  } catch (caught) {
    error.value = caught instanceof ApiError ? caught.message : 'No pudimos iniciar sesión.';
  } finally {
    loading.value = false;
  }
}

async function submitRegister(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    await auth.register(registerForm.name, registerForm.email, registerForm.password);
    afterLogin();
  } catch (caught) {
    error.value = caught instanceof ApiError ? caught.message : 'No pudimos crear la cuenta.';
  } finally {
    loading.value = false;
  }
}

async function demo(): Promise<void> {
  loading.value = true;
  error.value = '';
  try {
    await auth.loginAsDemo('customer');
    afterLogin();
  } catch (caught) {
    error.value =
      caught instanceof ApiError
        ? caught.message
        : 'La cuenta demo no existe. Ejecuta npm run seed.';
  } finally {
    loading.value = false;
  }
}

function fillDemo(): void {
  tab.value = 'login';
  loginForm.email = 'turista@puravida.demo';
  loginForm.password = 'Demo1234!';
}
</script>

<template>
  <v-container class="py-10 login-page" max-width="980">
    <v-row align="center" justify="center">
      <v-col cols="12" md="5">
        <div
          class="login-hero rounded-xl pa-8 text-white h-100 d-flex flex-column justify-center"
          :style="panelStyle"
        >
          <div class="text-h5 font-weight-bold mb-2">Bienvenido a Pura Vida Tours</div>
          <p class="text-body-2 mb-6">
            Ingresa para guardar tus reservas y favoritos. Este es un sitio de demostración:
            puedes entrar con la cuenta de <strong>turista demo</strong> sin registrarte.
          </p>
          <v-btn
            block
            color="white"
            class="text-primary"
            prepend-icon="mdi-account-star"
            :loading="loading"
            @click="demo"
          >
            Entrar como turista demo
          </v-btn>
        </div>
      </v-col>

      <v-col cols="12" md="6">
        <v-card class="pa-4">
          <v-tabs v-model="tab" color="primary" grow>
            <v-tab value="login">Ingresar</v-tab>
            <v-tab value="register">Crear cuenta</v-tab>
          </v-tabs>

          <v-card-text>
            <v-alert
              v-if="route.query.redirect"
              type="info"
              variant="tonal"
              density="compact"
              class="mb-4"
            >
              Para completar tu reserva necesitas iniciar sesión. Te recomendamos usar la
              cuenta de <strong>turista demo</strong>.
            </v-alert>

            <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>

            <v-window v-model="tab">
              <v-window-item value="login">
                <v-form @submit.prevent="submitLogin">
                  <v-text-field
                    v-model="loginForm.email"
                    label="Correo electrónico"
                    type="email"
                    variant="outlined"
                    prepend-inner-icon="mdi-email"
                    class="mb-2"
                  />
                  <v-text-field
                    v-model="loginForm.password"
                    label="Contraseña"
                    type="password"
                    variant="outlined"
                    prepend-inner-icon="mdi-lock"
                    class="mb-4"
                  />
                  <v-btn type="submit" color="primary" block size="large" :loading="loading">
                    Ingresar
                  </v-btn>
                </v-form>

                <v-divider class="my-4" />
                <div class="text-caption text-medium-emphasis mb-2">Acceso rápido demo:</div>
                <div class="d-flex ga-2">
                  <v-chip color="primary" variant="tonal" @click="fillDemo">
                    turista@puravida.demo
                  </v-chip>
                </div>
              </v-window-item>

              <v-window-item value="register">
                <v-form @submit.prevent="submitRegister">
                  <v-text-field
                    v-model="registerForm.name"
                    label="Nombre completo"
                    variant="outlined"
                    prepend-inner-icon="mdi-account"
                    class="mb-2"
                  />
                  <v-text-field
                    v-model="registerForm.email"
                    label="Correo electrónico"
                    type="email"
                    variant="outlined"
                    prepend-inner-icon="mdi-email"
                    class="mb-2"
                  />
                  <v-text-field
                    v-model="registerForm.password"
                    label="Contraseña (mínimo 8 caracteres)"
                    type="password"
                    variant="outlined"
                    prepend-inner-icon="mdi-lock"
                    class="mb-4"
                  />
                  <v-btn type="submit" color="primary" block size="large" :loading="loading">
                    Crear cuenta
                  </v-btn>
                </v-form>
              </v-window-item>
            </v-window>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.login-page {
  min-height: calc(100vh - 120px);
  display: flex;
  align-items: center;
}
.login-hero {
  box-shadow: 0 18px 40px rgba(11, 63, 46, 0.22);
}
</style>
