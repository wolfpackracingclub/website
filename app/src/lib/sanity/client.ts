import { createClient } from "@sanity/client";

// Public dataset: read without a token. Never add one here.
export const sanityClient = createClient({
  projectId: "ff4r8nrl",
  dataset: "production",
  apiVersion: "2026-12-01",
  useCdn: false, // static build: always fetch the latest published content
  perspective: "published",
});
