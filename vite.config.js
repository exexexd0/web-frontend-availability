import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import basicSsl from "@vitejs/plugin-basic-ssl";
export default defineConfig(({ mode }) => ({
    plugins: [react(), basicSsl()],
    server: {
        host: true,
        port: 3000,
        strictPort: true,
        proxy: {
            "/api": { target: loadEnv(mode, ".", "").VITE_API_PROXY_TARGET || "http://localhost:8081", changeOrigin: true },
            "/media": { target: "http://localhost:9000", changeOrigin: true },
        },
    },
}));
