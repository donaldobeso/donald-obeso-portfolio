import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import sanity, { sanityImageService } from '@sanity/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

const useSeedFallback = process.env.SANITY_USE_SEED_FALLBACK === 'true';
const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;

if (!projectId && !useSeedFallback) {
  throw new Error(
    'Missing PUBLIC_SANITY_PROJECT_ID. Set it in your environment or pass SANITY_USE_SEED_FALLBACK=true for offline builds.',
  );
}

const dataset = process.env.PUBLIC_SANITY_DATASET || 'production';
const apiVersion = process.env.PUBLIC_SANITY_API_VERSION || '2026-12-01';

export default defineConfig({
  output: 'server',
  adapter: vercel(),
  image: {
    service: sanityImageService(),
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    react(),
    sanity({
      projectId: projectId || 'placeholder',
      dataset,
      apiVersion,
      useCdn: true,
      studioBasePath: '/studio',
    }),
  ],
});
