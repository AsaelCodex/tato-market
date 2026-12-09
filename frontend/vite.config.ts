import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const BACKEND_URL = "http://localhost:3000";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    tsconfigPaths: true,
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
