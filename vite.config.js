import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import laravel from "laravel-vite-plugin";

export default defineConfig(({ mode }) => ({
  publicDir: false,
  plugins: [
    mode === "laravel" &&
      laravel({
        input: "resources/js/app.jsx",
        refresh: true,
      }),
    react(),
    tailwindcss(),
  ],
}));
