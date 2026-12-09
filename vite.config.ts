import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * Atelier Aura is deployed as a GitHub organization site
 * (https://atelieraura.github.io) so the base path is the domain root.
 */
export default defineConfig({
  base: "/",
  plugins: [react()],
  build: {
    target: "es2022",
    cssCodeSplit: false,
    sourcemap: false,
    chunkSizeWarningLimit: 400,
  },
});
