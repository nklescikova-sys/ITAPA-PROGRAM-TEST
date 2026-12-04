/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { resolve } from 'node:path';

export default defineConfig(({ mode, command, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // V dev režime bežíme na "/", pri builde a náhľade berieme cestu z VITE_BASE_URL.
  let base = '/';
  if ((command === 'build' || isPreview) && env.VITE_BASE_URL) {
    base = new URL(env.VITE_BASE_URL).pathname;
  }
  // Dve stránky: landing page (index.html) a aplikácia (app/index.html).
  const pages = {
    main: resolve(__dirname, 'index.html'),
    app: resolve(__dirname, 'app/index.html'),
  };
  // režimy "artifact" (aplikácia) a "artifact-landing" (landing page): náhľad na claude.ai –
  // jedna stránka, jeden súbor JS/CSS, písma vložené priamo
  const artifact = mode === 'artifact' || mode === 'artifact-landing';
  if (artifact) base = './';
  return {
    base,
    build: artifact
      ? {
          outDir: mode === 'artifact' ? 'dist-artifact' : 'dist-artifact-landing',
          assetsInlineLimit: 10_000_000,
          rollupOptions: {
            input: mode === 'artifact' ? pages.app : pages.main,
            output: { inlineDynamicImports: true },
          },
        }
      : { rollupOptions: { input: pages } },
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'Abeceda',
          short_name: 'Abeceda',
          description: 'Učíme sa písmenká A–E',
          lang: 'sk',
          // nainštalovaná aplikácia sa otvorí rovno v aplikácii, nie na landing page
          start_url: 'app/',
          scope: '.',
          display: 'standalone',
          orientation: 'any',
          background_color: '#ffffff',
          theme_color: '#68B448',
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,mp3,webmanifest}'],
          // offline: neznáme adresy v aplikácii vedú do aplikácie
          navigateFallback: 'app/index.html',
          navigateFallbackAllowlist: [/\/app\//],
        },
      }),
    ],
    test: { include: ['tests/**/*.test.ts'] },
  };
});
