import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

const stage = process.env.L_HOMEPAGE_BUILD_DIR;

export default defineConfig({
  integrations: [react()],
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  ...(stage && { publicDir: resolve(stage, "public"), outDir: resolve(stage, "dist") }),
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
