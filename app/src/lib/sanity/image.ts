import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { sanityClient } from "./client";

const builder = createImageUrlBuilder(sanityClient);

// Usage: urlFor(image).width(800).url()
export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto("format");
}
