import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// PWA instalavel (RF-08) + cache do ultimo catalogo visto para abrir offline (RF-09).
// Em dev, o proxy manda /api para o backend (mesma origem que teremos em producao).
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/icon-192.png", "icons/icon-512.png"],
      manifest: {
        name: "Casa Cumari",
        short_name: "Casa Cumari",
        description: "Conservas, pimentas, molhos e geleias artesanais",
        lang: "pt-BR",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#f6efe2", // papel
        theme_color: "#a3221b", // cumari
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        navigateFallback: "/index.html",
        runtimeCaching: [
          {
            // Catalogo e filtros abrem offline depois da primeira visita.
            urlPattern: ({ url }) =>
              url.pathname.startsWith("/api/produtos") || url.pathname.startsWith("/api/filtros"),
            handler: "NetworkFirst",
            options: { cacheName: "catalogo", expiration: { maxEntries: 200 } },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:8000" },
  },
});
