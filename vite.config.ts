import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'node:url';

// Publicado no GitHub Pages em /prospera/ (projeto, não página de usuário).
// Se você mudar para um domínio próprio, troque "base" para "/".
export default defineConfig({
  base: '/prospera/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png'],
      manifest: {
        name: 'Próspera — Inteligência Financeira',
        short_name: 'Próspera',
        description: 'Gestão financeira pessoal e construção de patrimônio.',
        theme_color: '#1f7d54',
        background_color: '#f0faf4',
        display: 'standalone',
        start_url: '/prospera/',
        scope: '/prospera/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  server: { port: 5173 },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
