import { sentryVitePlugin } from "@sentry/vite-plugin";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import env from 'vite-plugin-env-compatible'

export default defineConfig({
  plugins: [react(), env(), sentryVitePlugin({
    org: "keart",
    project: "sideways-admin"
  })],

  resolve: {
    alias: [{ find: "@", replacement: "/src" }],
  },

  build: {
    sourcemap: true
  }
});