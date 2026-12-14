import { checkPublicFiles } from './scripts/releaseGuard';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { readFile } from 'node:fs/promises';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'check-public-files',
        apply: 'build',
        buildStart() { checkPublicFiles(path.resolve(import.meta.dirname, 'public')); },
      },
      {
        name: 'ios-archive-source',
        enforce: 'pre',
        resolveId(source) {
          const match = /^\.\.\/\.\.\/expo-mobile-app\/(App|TestBanner)\.tsx\?raw$/.exec(source);
          if (match) return '\0ios-archive-source:' + match[1];
        },
        async load(id) {
          if (!id.startsWith('\0ios-archive-source:')) return;
          const name = id.slice('\0ios-archive-source:'.length);
          const file = path.resolve(import.meta.dirname, 'expo-mobile-app', name + '.tsx');
          this.addWatchFile(file);
          return 'export default ' + JSON.stringify(await readFile(file, 'utf8'));
        },
      },
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: [
          'favicon.ico',
          'apple-touch-icon.png',
          'icon.svg',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          '.well-known/assetlinks.json',
          'twa-manifest.json',
          'sw-notifications.js',
        ],
        manifest: {
          id: '/',
          name: 'Full Stack Developer Academy',
          short_name: 'FS Academy',
          description: 'Interaktywna platforma edukacyjna do nauki programowania od podstaw do poziomu Full Stack Developera.',
          theme_color: '#4f46e5',
          background_color: '#020617',
          display: 'standalone',
          orientation: 'any',
          start_url: '/app',
          scope: '/',
          categories: ['education', 'developer tools'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          importScripts: ['/sw-notifications.js'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,webp,svg,woff,woff2,json}'],
          globIgnores: ['promo/**', 'play-store/**', 'app-store/**', 'assets/aistudio/**', '__/**'],
          navigateFallbackDenylist: [
            /^\/__\//,
            /^\/promo\//,
            /^\/play-store\//,
            /^\/app-store\//,
            /^\/labs\//,
            /^\/\.well-known\//,
            /\.(txt|xml|zip|tar|gz|keystore|aab|apk|json|png|jpg|jpeg|webp|ico|svg|html|webmanifest)$/i,
          ],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      {
        name: 'pwa-dev-hmr-guard',
        apply: 'serve',
        transform(code, id) {
          if (!id.includes('pwa-entry-point-loaded')) {
            return null;
          }
          if (process.env.DISABLE_HMR === 'true') {
            return 'export default function registerDevSW() {}';
          }
          return code.replace(
            /import\.meta\.hot\.send\(([^)]+)\);/,
            `if (import.meta.hot) { import.meta.hot.on('vite:ws:connect', () => { import.meta.hot?.send($1); }); }`
          );
        },
      },
    ],
    build: {
      chunkSizeWarningLimit: 1500,
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
