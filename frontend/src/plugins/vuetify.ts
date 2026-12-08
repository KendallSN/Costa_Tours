import { createVuetify } from 'vuetify';

/**
 * Palette sampled from Costa Rica's beach-and-rainforest destinations:
 * deep jungle greens for actions, sun yellow for accents, lagoon turquoise
 * as a secondary highlight and warm sand for page backgrounds.
 */
export default createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#0B6B4B',
          secondary: '#EAB308',
          accent: '#0D9488',
          warning: '#F59E0B',
          success: '#15803D',
          info: '#0E7490',
          background: '#F6FAEE',
          surface: '#FFFFFF',
          error: '#B91C1C',
          jungle: '#0B3F2E',
          lagoon: '#0E9F9A',
          sand: '#F3E4B8',
          sun: '#FACC15',
        },
      },
      dark: {
        colors: {
          primary: '#34D399',
          secondary: '#FACC15',
          accent: '#2DD4BF',
          warning: '#F59E0B',
          success: '#22C55E',
          info: '#38BDF8',
          background: '#071F18',
          surface: '#0E2C22',
          error: '#F87171',
          jungle: '#052018',
          lagoon: '#14B8A6',
          sand: '#D9C69A',
          sun: '#FDE047',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg' },
    VCard: { rounded: 'xl' },
  },
});
