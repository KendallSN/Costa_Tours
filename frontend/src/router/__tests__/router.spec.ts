import { describe, expect, it } from 'vitest';
import router from '@/router';

describe('router', () => {
  it('resolves the home route', () => {
    expect(router.resolve('/').name).toBe('home');
  });

  it('resolves the not-found route', () => {
    expect(router.resolve('/404').name).toBe('not-found');
  });

  it('registers a catch-all route', () => {
    const catchAll = router
      .getRoutes()
      .find((route) => route.path === '/:pathMatch(.*)*');

    expect(catchAll).toBeDefined();
  });
});
