import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// Exporting Vite configuration
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Resolving "@" to the "src" folder
      "@": path.resolve(__dirname, "src"),
    },
  },
});
