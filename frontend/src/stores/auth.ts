import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { api, getToken, setToken } from '@/services/http';
import type { AuthResult, PublicUser } from '@/types';

const USER_KEY = 'pvt.user';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getToken());
  const user = ref<PublicUser | null>(loadUser());
  const sessionExpired = ref(false);
  let expirationTimer: number | undefined;

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const isAdmin = computed(() => user.value?.role === 'admin');

  function getTokenExpiration(accessToken: string): number | null {
    const payload = accessToken.split('.')[1];
    if (!payload) {
      return null;
    }

    try {
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
      const expiration = (JSON.parse(decoded) as { exp?: unknown }).exp;
      return typeof expiration === 'number' && Number.isFinite(expiration)
        ? expiration * 1000
        : null;
    } catch {
      return null;
    }
  }

  function clearExpirationTimer(): void {
    if (expirationTimer !== undefined) {
      window.clearTimeout(expirationTimer);
      expirationTimer = undefined;
    }
  }

  function scheduleExpiration(accessToken: string): void {
    clearExpirationTimer();
    const expiration = getTokenExpiration(accessToken);
    if (expiration === null) {
      return;
    }

    expirationTimer = window.setTimeout(() => {
      if (token.value === accessToken) {
        expireSession();
      }
    }, Math.max(0, expiration - Date.now()));
  }

  function loadUser(): PublicUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as PublicUser;
    } catch {
      return null;
    }
  }

  function apply(result: AuthResult): void {
    token.value = result.accessToken;
    user.value = result.user;
    setToken(result.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    scheduleExpiration(result.accessToken);
  }

  function clear(): void {
    clearExpirationTimer();
    sessionExpired.value = false;
    token.value = null;
    user.value = null;
    setToken(null);
    localStorage.removeItem(USER_KEY);
  }

  function expireSession(): void {
    if (!token.value) {
      return;
    }
    clear();
    sessionExpired.value = true;
  }

  function dismissSessionExpired(): void {
    sessionExpired.value = false;
  }

  async function login(email: string, password: string): Promise<void> {
    apply(await api.post<AuthResult>('/auth/login', { email, password }));
  }

  async function register(name: string, email: string, password: string): Promise<void> {
    apply(await api.post<AuthResult>('/auth/register', { name, email, password }));
  }

  async function loginAsDemo(role: 'admin' | 'customer'): Promise<void> {
    apply(await api.post<AuthResult>('/auth/demo', { role }));
  }

  async function refreshUser(): Promise<void> {
    if (!token.value) {
      return;
    }
    try {
      user.value = await api.get<PublicUser>('/auth/me');
      localStorage.setItem(USER_KEY, JSON.stringify(user.value));
    } catch {
      clear();
    }
  }

  function logout(): void {
    clear();
  }

  if (token.value) {
    scheduleExpiration(token.value);
  }

  return {
    token,
    user,
    sessionExpired,
    isAuthenticated,
    isAdmin,
    login,
    register,
    loginAsDemo,
    refreshUser,
    logout,
    dismissSessionExpired,
  };
});
