import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  return {
    plugins: [vue()],
    server: { proxy: { "/api": "http://127.0.0.1:3000" } },
    base: command === "serve" ? "/" : "/webapp-dev/",
  };
});
