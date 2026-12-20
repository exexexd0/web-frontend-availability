import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist-tauri",
    rolldownOptions: { input: "desktop.html" },
  },
  worker: { format: "es" },
});
