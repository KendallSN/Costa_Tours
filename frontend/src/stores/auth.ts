import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { api, getToken, setToken } from '@/services/http';
import type { AuthResult, PublicUser } from '@/types';

const USER_KEY = 'pvt.user';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getToken());
  const user = ref<PublicUser | null>(loadUser());

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const isAdmin = computed(() => user.value?.role === 'admin');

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
  }

  function clear(): void {
    token.value = null;
    user.value = null;
    setToken(null);
    localStorage.removeItem(USER_KEY);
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

  return {
    token,
    user,
    isAuthenticated,
    isAdmin,
    login,
    register,
    loginAsDemo,
    refreshUser,
    logout,
  };
});
