import { defineQuery } from "groq";

// The page with this slug is served at "/".
export const HOME_SLUG = "home";

// Turns a `link` or `button` into a URL.
const HREF = `"href": select(
  linkType == "external" => url,
  page->slug.current == "${HOME_SLUG}" => "/",
  "/" + page->slug.current + "/"
)`;

// Everything SanityImage needs from a `photo` field. Alt text lives on the photo
// itself (set once in the Media tab), not on each use.
const PHOTO = `
  asset,
  crop,
  hotspot,
  "alt": asset->altText,
  "filename": asset->originalFilename,
  "aspectRatio": asset->metadata.dimensions.aspectRatio
`;

export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_type == "siteSettings" && _id == "siteSettings"][0]{
    logo{ ${PHOTO} },
    logoText,
    favicon{ ${PHOTO} },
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
