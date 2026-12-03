import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'Hotel Casa Laura - Reservas',
        short_name: 'Casa Laura',
        description: 'Gestión de reservas del Hotel Casa Laura',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#1d4e89',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precaché: los archivos de la app (llevan hash, así que son seguros de guardar)
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        cleanupOutdatedCaches: true,

        // Sin red, las rutas de la SPA se responden con index.html (el router de Vue hace el resto),
        // pero la API y Socket.IO nunca reciben ese respaldo
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/socket\.io\//],

        runtimeCaching: [
          {
            // Solo las dos lecturas principales. No se guardan /exportar, /reservas/:id ni
            // ninguna escritura (POST, PUT, DELETE): esas siempre van directo a la red.
            urlPattern: ({ url, request }) =>
              request.method === 'GET' &&
              (url.pathname === '/api/reservas' || url.pathname === '/api/habitaciones'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-lectura',
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // La SPA pide /api/... y Vite lo reenvía a la API de Casa Laura
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      // Para el tiempo real (Socket.IO), con soporte de WebSocket
      '/socket.io': {
        target: 'http://localhost:3000',
        ws: true,
      },
    },
  },
})