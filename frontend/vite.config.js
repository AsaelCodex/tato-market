import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const BACKEND_URL = process.env.BACKEND_PROXY_URL || "http://localhost:3000";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    proxy: {
      "/auth": { target: BACKEND_URL, changeOrigin: true },
      "/productos": { target: BACKEND_URL, changeOrigin: true },
      "/pedidos": { target: BACKEND_URL, changeOrigin: true },
      "/uploads": { target: BACKEND_URL, changeOrigin: true },
    },
  },
});
