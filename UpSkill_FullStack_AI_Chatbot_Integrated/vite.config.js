import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    // In development the React app calls "/api/..." and Vite forwards it to the Express server
    // (PORT in .env, 5001 by default), so the browser never needs the API address or any secret.
    proxy: { "/api": { target: "http://127.0.0.1:5001", changeOrigin: true } },
  },
});
