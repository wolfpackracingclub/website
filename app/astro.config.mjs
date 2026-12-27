// @ts-check
import { defineConfig } from "astro/config";

import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  site: "https://www.wolfpackracingclub.org",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [sitemap()],
  // Sanity images are downloaded and optimized at build time, then served from our own host.
  image: { domains: ["cdn.sanity.io"] },
  vite: {
    plugins: [tailwindcss()],
  },
});
