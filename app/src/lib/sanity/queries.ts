import { defineQuery } from "groq";

// The page with this slug is served at "/".
export const HOME_SLUG = "home";

// Turns a `link` or `button` into a URL.
const HREF = `"href": select(
  linkType == "external" => url,
  page->slug.current == "${HOME_SLUG}" => "/",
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
