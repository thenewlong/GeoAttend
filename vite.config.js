import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['pwa192.png', 'pwa512.png'],
      manifest: {
        name: 'GeoAttend — NIELIT Agartala',
        short_name: 'GeoAttend',
        description: 'Campus GPS Geofence & Live Selfie Attendance System',
        theme_color: '#FAFAFA',
        background_color: '#FAFAFA',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/pwa192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024, // 6 MB
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpeg,jpg,webp}'],
        navigateFallbackDenylist: [/^\/api/],
      },
    }),
  ],
});