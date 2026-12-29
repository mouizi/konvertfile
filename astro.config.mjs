import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://konvertfile.com',
  output: 'static',
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util', '@huggingface/transformers'],
    },
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'fr', 'ar', 'ru'],
    routing: {
      prefixDefaultLocale: true,
    },
  },
});