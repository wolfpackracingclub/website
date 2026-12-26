import { defineQuery } from "groq";

// Turns a `link` or `button` into a URL. The page with slug "home" is served at "/".
const HREF = `"href": select(
  linkType == "external" => url,
  page->slug.current == "home" => "/",
  "/" + page->slug.current + "/"
)`;

export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_type == "siteSettings" && _id == "siteSettings"][0]{
    logo{
      alt,
      asset,
      crop,
      hotspot,
      "aspectRatio": asset->metadata.dimensions.aspectRatio
    },
    header{
      navLinks[]{ _key, label, ${HREF} },
      cta{ label, variant, ${HREF} }
    }
  }
`);

export const PAGES_QUERY = defineQuery(`
  *[_type == "page" && defined(slug.current)]{
    title,
    "slug": slug.current,
    seo{ title, description }
  }
`);
