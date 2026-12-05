import tseslint from 'typescript-eslint';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

// Prettier owns formatting; ESLint owns correctness. `eslint-config-prettier`
// goes last so the stylistic Vue rules that fight Prettier are switched off
// instead of being fixed and immediately undone by the formatter.
export default tseslint.config(
  {
    ignores: ['dist', 'coverage', 'node_modules'],
  },
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    // Vue SFCs need the TypeScript parser inside <script lang="ts">; the Vue
    // flat config only wires the template parser.
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
  },
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  prettier,
);
