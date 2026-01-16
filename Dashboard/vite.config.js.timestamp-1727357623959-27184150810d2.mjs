// vite.config.js
import { sentryVitePlugin } from "file:///D:/newton-2024/Sideways/Dashboard/node_modules/@sentry/vite-plugin/dist/esm/index.mjs";
import { defineConfig } from "file:///D:/newton-2024/Sideways/Dashboard/node_modules/vite/dist/node/index.js";
import react from "file:///D:/newton-2024/Sideways/Dashboard/node_modules/@vitejs/plugin-react/dist/index.mjs";
import env from "file:///D:/newton-2024/Sideways/Dashboard/node_modules/vite-plugin-env-compatible/dist/index.mjs";
var vite_config_default = defineConfig({
  plugins: [react(), env(), sentryVitePlugin({
    org: "keart",
    project: "sideways-admin"
  })],
  resolve: {
    alias: [{ find: "@", replacement: "/src" }]
  },
  build: {
    sourcemap: true
  }
});
export {
  vite_config_default as default
};
