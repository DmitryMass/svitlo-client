import react from '@vitejs/plugin-react';

import path from 'path';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';
import { VitePWA } from 'vite-plugin-pwa';

import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    svgr(),
    VitePWA({
      // The app registers the worker and waits for active dialogs before reload.
      injectRegister: false,
      includeManifestIcons: false,
      manifest: {
        name: 'Світло у Дніпрі',
        short_name: 'Світло',
        lang: 'uk',
        description: 'Графіки відключень ДТЕК і ЦЕК у Дніпрі',
        theme_color: '#f4f6fa',
        background_color: '#f4f6fa',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/icons/manifest-icon-192.maskable.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/manifest-icon-192.maskable.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icons/manifest-icon-512.maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/manifest-icon-512.maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp,woff2}'],
        globIgnores: ['vite.svg'],
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        // The client explicitly marks validated offline schedules as saved copies.
        navigateFallbackDenylist: [/^\/svitlo\//],
      },
      devOptions: {
        enabled: false,
        type: 'module',
      },
    }),
  ],
  server: {
    proxy: {
      '/svitlo/': 'http://localhost:3000',
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
