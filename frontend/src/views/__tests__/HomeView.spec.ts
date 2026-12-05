import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { createVuetify } from 'vuetify';
import HomeView from '@/views/HomeView.vue';

describe('HomeView', () => {
  it('renders the product name', () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createVuetify()],
        stubs: { RouterLink: true },
      },
    });

    expect(wrapper.text()).toContain('Pura Vida Tours');
  });
});
