# Future ideas

Add-ons we might want later. Nothing here is being built yet.

## Banners

- **Variants:** a `variant` field with a fixed list of looks. The variant sets the banner's background colour. The colours themselves stay in code, as with buttons.
- **Certain pages only:** limit a banner to chosen pages; with none chosen it shows everywhere. On other pages, the next eligible banner in the list takes its place, so each page shows the highest banner that is on, within its dates and allowed on that page.

## Icons

- **Icon list:** a reusable Sanity field where editors pick an icon from a fixed list, for use anywhere (buttons, cards, sections and so on), not just banners. Each name in the list matches a Lucide SVG in `app/src/assets/icons/`.

## Photos

- **Minimum width for hero photos:** check the width of the main hero's `photo` and the page's `headerPhoto` in Studio. Under 1600px is an error that blocks publishing; 1600 to 1999px is only a warning, because 1920px photos are common and look fine. Measure the width left after cropping; the full size is in the photo's reference (`image-…-1100x733-webp`), so nothing needs fetching. Don't put it on the `photo` type itself, or it would reject the logo and other small images. Replace the Home photo (1100px) first, or Home can't be published.

## Embeds

- **Instagram on Home ("In the Wild"):** a split section with text and social links on the left and the club's latest posts on the right. Needs an `embed` type that `splitSection` accepts; the same type would hold the Join form and Zeffy.
  - **Option 1, the official profile embed (preferred):** an iframe of `https://www.instagram.com/wolfpackracingclub/embed/`. Free, and always shows the last six posts in a fixed 3×2 grid. When tested, three of the six pictures were still blank after 8 seconds, so check that first. Load it lazily: Instagram can track visitors.
  - **Option 2, our own 2×2 grid:** fetch the last four posts from Instagram's API at build time. Needs a professional account and an access key renewed at least every 60 days, and new posts only show after a rebuild.
  - **Fallback:** a team photo instead of the feed, which needs no code.
