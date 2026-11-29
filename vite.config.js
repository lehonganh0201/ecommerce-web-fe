import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from "path";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // Bản production bỏ console.log/console.debug (log gỡ lỗi, có chỗ in cả token); giữ console.error/warn.
  esbuild: mode === "production" ? { pure: ["console.log", "console.debug"] } : undefined,
  resolve: {
    alias: {
      /* eslint-disable no-undef */
      "@": path.resolve(__dirname, "./src"),
      "sockjs-client": "sockjs-client/dist/sockjs.js",
    },
  },
}));
