# Future ideas

Add-ons we might want later. Nothing here is being built yet.

## Banners

- **Variants:** a `variant` field with a fixed list of looks. The variant sets the banner's background colour. The colours themselves stay in code, as with buttons.
- **Certain pages only:** limit a banner to chosen pages; with none chosen it shows everywhere. On other pages, the next eligible banner in the list takes its place, so each page shows the highest banner that is on, within its dates and allowed on that page.

## Icons

- **Icon list:** a reusable Sanity field where editors pick an icon from a fixed list, for use anywhere (buttons, cards, sections and so on), not just banners. Each name in the list matches a Lucide SVG in `app/src/assets/icons/`.

## Photos

- **Minimum width for hero photos:** check the width of the main hero's `photo` and the page's `headerPhoto` in Studio. Under 1600px is an error that blocks publishing; 1600 to 1999px is only a warning, because 1920px photos are common and look fine. Measure the width left after cropping; the full size is in the photo's reference (`image-…-1100x733-webp`), so nothing needs fetching. Don't put it on the `photo` type itself, or it would reject the logo and other small images. Replace the Home photo (1100px) first, or Home can't be published.

## Practice schedule

- **Upcoming practices from TeamSnap:** a list of the next few real practices under `weeklySchedule`, so visitors can see whether an every-other-week practice is on this week. The weekly view stays as the normal week.
  - **How:** a small Cloudflare function reads the team's TeamSnap calendar link (Schedule → Settings → Sync Calendar / Export) about once an hour and returns only each practice's name, date, time and place. No rebuilds. If TeamSnap is down, hide the list.
  - **Keep the link secret:** store it in Cloudflare, never in the code or Sanity, because the calendar may include private notes.
  - **Check first:** what the calendar link includes and how quickly changes show up in it. The list also needs a design; it isn't in the Figma.
  - **Not a Google Calendar embed:** changes can take up to 24 hours to show, and it reveals the Google account name.

## Season pages

- **A page per season at `/seasons/2024-25/`:** every photo from that season. One template, `app/src/pages/seasons/[years].astro`, makes a page for each `season` in Sanity, so adding a season adds its page. `CLAUDE.md` needs an exception for that file.
  - **Photos:** found by their season tag in the Media tab, which matches the season's `years`. Nobody builds galleries by hand. First split the "2016-19" tag, which covers seasons 1 to 3, and tag the 2019-20 photos.
  - **Links:** the cards in `seasonCarousel` link to these pages.
  - **No `/gallery/` page:** the carousel on About already lists the seasons. Redirect `/gallery/` and the old single-photo links to `/about/`; do this at launch even if the season pages aren't built.

## Embeds

- **Instagram on Home ("In the Wild"):** a split section with text and social links on the left and the club's latest posts on the right. Needs an `embed` type that `splitSection` accepts; the same type would hold the Join form and Zeffy.
  - **Option 1, the official profile embed (preferred):** an iframe of `https://www.instagram.com/wolfpackracingclub/embed/`. Free, and always shows the last six posts in a fixed 3×2 grid. When tested, three of the six pictures were still blank after 8 seconds, so check that first. Load it lazily: Instagram can track visitors.
  - **Option 2, our own 2×2 grid:** fetch the last four posts from Instagram's API at build time. Needs a professional account and an access key renewed at least every 60 days, and new posts only show after a rebuild.
  - **Fallback:** a team photo instead of the feed, which needs no code.
