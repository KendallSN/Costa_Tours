import { createVuetify } from 'vuetify';

export default createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#0F766E',
          secondary: '#84CC16',
          accent: '#0EA5E9',
          warning: '#F97316',
          background: '#FFFBF3',
          surface: '#FFFFFF',
          error: '#B91C1C',
        },
      },
      dark: {
        colors: {
          primary: '#0F766E',
          secondary: '#84CC16',
          accent: '#0EA5E9',
          warning: '#F97316',
          background: '#0B1F1E',
          surface: '#12302E',
          error: '#B91C1C',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg' },
    VCard: { rounded: 'xl' },
  },
});
