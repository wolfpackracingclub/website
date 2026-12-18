import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: "ff4r8nrl",
    dataset: "production",
  },
  deployment: {
    appId: "eumypgzmx43of5yq7n9pyh22",
    autoUpdates: true,
  },
  typegen: {
    // Find GROQ queries in the Astro app and write types next to them.
    path: "../app/src/**/*.{ts,astro}",
    schema: "schema.json",
    generates: "../app/src/lib/sanity/types.ts",
    formatGeneratedCode: false,
  },
});
