import { defineConfig } from "vite";

// Backend CORS faqat http://localhost:5173 ga ruxsat beradi, shuning uchun port shu bo'lishi shart.
export default defineConfig({
  esbuild: { jsx: "automatic" },
  server: { port: 5173, strictPort: true },
});
