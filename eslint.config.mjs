import eslintPluginAstro from 'eslint-plugin-astro';
import tseslint from 'typescript-eslint';

export default [
  {
    ignores: [
      'dist/**',
      '.astro/**',
      '.vercel/**',
      'backups/**',
      '.agents/**',
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@sanity/client',
              message:
                'Import @sanity/client only inside src/lib/content/sanity.ts to preserve vendor portability.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/lib/content/sanity.ts'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
];
