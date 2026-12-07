import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const dominioDir = decodeURIComponent(
  new URL("../../packages/dominio", import.meta.url).pathname
).replace(/^\/([A-Za-z]:)/, "$1");

export default defineConfig({
  root: "labs/vite",
  envDir: "../..",
  plugins: [react()],
  resolve: {
    alias: {
      "@dominio": dominioDir,
    },
  },
  build: { outDir: "../../dist", emptyOutDir: true },
});
