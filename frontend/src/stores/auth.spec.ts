import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth';

function createToken(expiration: number): string {
  const payload = btoa(JSON.stringify({ exp: expiration }));
  return `header.${payload}.signature`;
}

describe('auth session expiration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
    localStorage.clear();
    setActivePinia(createPinia());
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('clears the session and marks it expired when the access token expires', () => {
    localStorage.setItem('pvt.accessToken', createToken(1767225602));
    localStorage.setItem(
      'pvt.user',
      JSON.stringify({
        id: 'user-1',
        name: 'Tourist',
        email: 'tourist@example.com',
        role: 'customer',
        favorites: [],
      }),
    );

    const auth = useAuthStore();
    vi.advanceTimersByTime(2000);

    expect(auth.sessionExpired).toBe(true);
    expect(auth.isAuthenticated).toBe(false);
    expect(localStorage.getItem('pvt.accessToken')).toBeNull();
    expect(localStorage.getItem('pvt.user')).toBeNull();
  });
});
