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
  "aspectRatio": asset->metadata.dimensions.aspectRatio,
  "width": asset->metadata.dimensions.width
`;

// Rich text, with each link turned into a URL.
const RICH_TEXT = `{ ..., markDefs[]{ ..., ${HREF} } }`;

// The fields that `textBlock` and `textSection` share.
const TEXT_BLOCK = `
  heading,
  description[]${RICH_TEXT},
  checklist,
  buttons[]{ _key, label, variant, ${HREF} }
`;

export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_type == "siteSettings" && _id == "siteSettings"][0]{
    logo{ ${PHOTO} },
    logoText,
    favicon{ ${PHOTO} },
    header{
      navLinks[]{ _key, label, ${HREF} },
      cta{ label, variant, ${HREF} }
    },
    "banners": banners[enabled != false && end > now()]{
      _key,
      start,
      end,
      text[]${RICH_TEXT},
      mobileText[]${RICH_TEXT}
    },
    footer{
      logo{ ${PHOTO} },
      linkGroups[]{ _key, heading, links[]{ _key, label, ${HREF} } },
      email
    }
  }
`);

export const PAGES_QUERY = defineQuery(`
  *[_type == "page" && defined(slug.current)]{
    title,
    "slug": slug.current,
    headerPhoto{ ${PHOTO} },
    intro[]${RICH_TEXT},
    seo{ title, description },
    sections[]{
      _key,
      _type,
      _type == "hero" => {
        eyebrow,
        heading,
        photo{ ${PHOTO} },
        buttons[]{ _key, label, variant, ${HREF} },
        text
      },
      _type == "splitSection" => {
        items[]{
          _key,
          _type,
          _type == "photo" => { ${PHOTO} },
          _type == "textBlock" => { ${TEXT_BLOCK} }
        }
      },
      _type == "textSection" => { ${TEXT_BLOCK} },
      _type == "statList" => {
        stats[]{ _key, value, label }
      },
      _type == "cardCarousel" => {
        heading,
        description[]${RICH_TEXT},
        cards[]{ _key, title, subtitle, description, photo{ ${PHOTO} } }
      },
      _type == "captionedPhotos" => {
        heading,
        items[]{ _key, title, description, photo{ ${PHOTO} } }
      },
      _type == "textCards" => {
        heading,
        cards[]{ _key, title, description }
      },
      _type == "seasonCarousel" => {
        heading,
        "seasons": *[_type == "season"] | order(years desc){
          _id, title, years, description, photo{ ${PHOTO} }
        }
      },
      _type == "raceList" => {
        heading,
        description[]${RICH_TEXT},
        races[]{ _key, name, date, location }
      },
      _type == "weeklySchedule" => {
        heading,
        periods[]->{
          _id, name, description, sessions[]{ _key, day, time, activity, place, mapUrl, note }
        }
      },
      _type == "calloutSection" => {
        callout->{ heading, description, button{ label, variant, ${HREF} } }
      }
    }
  }
`);
