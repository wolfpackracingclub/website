# Build steps

> The order to build the site in, from where `app/` is now to launch.
> Background and decisions live in [plan.md](plan.md); Astro basics in [tech-plan.md](tech-plan.md) (its §7–8, hand-written page files, are replaced by the Sanity-first approach below).
> Code conventions (folders, naming, rules) live in [CLAUDE.md](CLAUDE.md).

**The big idea: Sanity first, one thin slice at a time.** Get one page flowing Sanity → Astro → browser before any design. After that, every new section is built as a pair: its Sanity schema and its Astro component, together. Pages are never hand-written files; they're documents in Sanity.

---

## Checklist

- [x] 1. Site config (URLs)
- [ ] 2. Sanity project + Studio
- [ ] 3. First schemas: `page`, `siteSettings`, one section
- [ ] 4. Connect Astro to Sanity: one page renders
- [ ] 5. Design tokens (Tailwind theme)
- [ ] 6. Layout, Navbar, Footer
- [ ] 7. Sections, one pair at a time
- [ ] 8. Content: all 8 pages in Studio + 404
- [ ] 9. SEO: meta, sitemap, robots, redirects
- [ ] 10. Deploy, publish webhook, CI
- [ ] 11. Launch (DNS cutover, see plan.md §7)

---

## File structure

```
wolfpack-website/
├─ CLAUDE.md                 # code conventions (the rules)
├─ plan.md, tech-plan.md, build-steps.md
├─ app/                      # Astro site (own package.json)
│  ├─ public/                # served as-is: favicons, robots.txt, _redirects
│  └─ src/
│     ├─ assets/
│     │  ├─ icons/           # *.svg icons, imported as components
│     │  └─ images/          # logo etc. (content images live in Sanity)
│     ├─ components/
│     │  ├─ layout/          # site chrome: Navbar, Footer
│     │  ├─ sections/        # page-builder blocks, 1:1 with Sanity section types
│     │  └─ ui/              # small reusable pieces: Button, Container, SanityImage
│     ├─ layouts/
│     │  └─ Layout.astro     # <html>, <head>, Navbar, <main>, Footer
│     ├─ lib/
│     │  ├─ sanity/          # queries.ts, image.ts, generated types
│     │  └─ utils.ts         # small helpers (split into files when it grows)
│     ├─ pages/
│     │  ├─ [...slug].astro  # builds every page from Sanity (home included)
│     │  └─ 404.astro
│     └─ styles/
│        └─ global.css       # Tailwind import + @theme tokens
└─ studio/                   # Sanity Studio (own package.json)
   └─ schemaTypes/
      ├─ documents/          # page, siteSettings
      ├─ sections/           # hero, richText, faqList… (match components/sections/)
      ├─ objects/            # reusable fields: seo, link, imageWithAlt
      └─ index.ts            # registers them all
```

**Why by type, not by page:** with a page builder, pages aren't files, they're Sanity documents. Components can't belong to a page, because an editor can put any section on any page. So folders group by *what a thing is*.

**Can this be changed later?** Yes, cheaply. Moving a file means fixing its imports, and `npm run check` lists every broken one. It's a 20-minute cleanup at worst, so don't agonise; follow CLAUDE.md and move on.

---

## 1. Site config

Match the old site's URLs from day one ([plan.md §5](plan.md)). In `app/astro.config.mjs`, add to `defineConfig`:

```js
site: "https://www.wolfpackracingclub.org",
trailingSlash: "always",
build: { format: "directory" },
```

**Done when:** `npm run build` succeeds and output is `dist/index.html` (and later `dist/<slug>/index.html`).

---

## 2. Sanity project + Studio

1. Make a Sanity account on the club's shared address (plan.md §4).
2. From the repo root (it asks for an organization; create one for the club):
   ```sh
   npx sanity@latest init --project-name "Wolfpack Racing Club" --dataset-default --template clean --typescript --output-path studio
   ```
   This also installs Sanity's MCP server and agent skills. Make sure the MCP ends up in `.mcp.json` for Claude Code.
3. `cd studio && npm run dev`. Studio runs at http://localhost:3333.
4. Note the **project ID** (sanity.io/manage). It's not a secret.
5. No CORS setup needed: Astro fetches at build time from Node, not from a browser. (Only needed later if pages ever fetch from Sanity in the browser.)

**Done when:** you can log in to the local Studio.

### How Sanity compares to Contentful

Same idea: content lives in a hosted database, the site fetches it over an API. Differences you'll notice:

|                  | Contentful                           | Sanity                                                 |
| ---------------- | ------------------------------------ | ------------------------------------------------------ |
| Content model    | Clicked together in the web UI       | **Written in code** (`studio/schemaTypes/`), reviewed in PRs |
| Querying         | REST or GraphQL                      | **GROQ** (Sanity's query language; GraphQL optional)   |
| Editor           | Contentful's app                     | **Studio**: a React app you configure and deploy       |
| Rich text        | Rich Text JSON                       | **Portable Text** JSON (same idea)                     |
| Images           | Images API                           | Image CDN with URL params (`?w=800&auto=format`)       |

GROQ in 30 seconds:

```groq
*[_type == "page" && slug.current == "leadership"][0]{
  title,
  "slug": slug.current,
  seo,
  sections[]{ ..., image{ alt, asset-> } }
}
```

`*` = all documents, `[ … ]` = filter, `[0]` = first one, `{ … }` = which fields to return, `->` = follow a reference (like a join).

---

## 3. First schemas

In `studio/schemaTypes/`, the smallest useful set:

- **`objects/seo.ts`**: `title`, `description` (required, max ~160 chars).
- **`documents/page.ts`**: `title`, `slug` (required, unique), `seo`, `sections` (array; for now only `richText`).
- **`documents/siteSettings.ts`**: one document only. Nav links, social URLs, footer text.
- **`sections/richText.ts`**: one Portable Text field.

Register them in `schemaTypes/index.ts`. In Studio, create a page with slug `about-boston-dragon-boat` and some text, and **Publish** it.

**Home page rule:** the home page is a `page` with slug `home`; the site serves it at `/`.

---

## 4. Connect Astro to Sanity

The client is already set up in `app/src/lib/sanity/client.ts` with plain `@sanity/client`. There's no Astro integration and nothing Sanity-related in `astro.config.mjs`. (Not `@sanity/astro`: it pulls in React and the whole Studio, which only an embedded Studio needs.)

Add each library with the first code that uses it, from `app/`:

| Package              | Add when                                             |
| -------------------- | ---------------------------------------------------- |
| `groq`               | The first query (`defineQuery`)                      |
| `astro-portabletext` | The first rich text field is rendered                |
| `@sanity/image-url`  | The first image is rendered (with `lib/sanity/image.ts`) |

Then:

1. `src/lib/sanity/queries.ts`: GROQ queries live here, nowhere else, each wrapped in `defineQuery` with a unique `*_QUERY` name.
2. `src/pages/[...slug].astro`:
   - `getStaticPaths()` fetches every page slug and returns `{ params: { slug: … } }` for each (`undefined` for `home`, which makes it `/`). Queries it uses must be imported, not declared in the page's frontmatter (Astro runs `getStaticPaths` separately).
   - The page renders `<Layout>` + its sections. Each section's `_type` picks the component, e.g. `richText` → `<RichText />`.
3. Calling Sanity looks like:
   ```ts
   import { sanityClient } from "../lib/sanity/client";
   import { PAGE_QUERY } from "../lib/sanity/queries";

   const page = await sanityClient.fetch(PAGE_QUERY, { slug });
   ```
   This runs **at build time only**. Visitors get plain HTML; they never talk to Sanity (except to load images from its CDN).
4. **Types:** after changing a schema or a query, run `npm run typegen` in `studio/`. It writes `app/src/lib/sanity/types.ts`, and `sanityClient.fetch` is then typed, so `npm run check` catches field typos.

**Done when:** `/about-boston-dragon-boat/` shows the text from Studio. Edit it in Studio, publish, refresh the page in `npm run dev`: the change shows.

---

## 5. Design tokens (the "Tailwind config")

### What this is

Tailwind v4 has **no `tailwind.config.js`**. The config lives in CSS, in `app/src/styles/global.css`, inside an `@theme` block.

Tailwind already ships a default theme: colours (`red-600`, `gray-100`…), a spacing scale (`p-4` = 1rem), font sizes, breakpoints (`sm`, `md`, `lg`). Every class reads from that theme. "Design tokens" means: **add your brand's values to the theme, and you get classes named after them.**

| You write in `@theme`           | You get classes                           |
| ------------------------------- | ----------------------------------------- |
| `--color-brand: #c8102e;`       | `bg-brand`, `text-brand`, `border-brand`… |
| `--color-brand-dark: #8a0b20;`  | `bg-brand-dark`, `hover:bg-brand-dark`…   |
| `--font-display: "Oswald";`     | `font-display`                            |

### Example `global.css`

```css
@import "tailwindcss";

@theme {
  /* Brand colours: pull these from the logo / old site */
  --color-brand: #c8102e;
  --color-brand-dark: #8a0b20;
  --color-ink: #1a1a1a;   /* body text */
  --color-paper: #fafaf7; /* page background */

  /* Fonts (install first, see below) */
  --font-sans: "Inter Variable", system-ui, sans-serif; /* overrides the default */
  --font-display: "Oswald Variable", sans-serif;        /* headings */
}

/* Defaults for plain HTML elements */
@layer base {
  body {
    @apply bg-paper font-sans text-ink;
  }
  h1, h2, h3 {
    @apply font-display;
  }
}
```

### In practice

1. **Pick very few values.** 1–2 brand colours, one text colour, one background. Use Tailwind's `gray-*` for borders and muted text.
2. **Fonts:** at most two, self-hosted via Fontsource: `npm i @fontsource-variable/inter @fontsource-variable/oswald`, imported at the top of `Layout.astro`.
3. **Don't customise spacing, sizes or breakpoints** unless something's missing.
4. **Reuse by making components, not CSS classes.** Same classes 3 times → make a `ui/` component.
5. **Install the "Tailwind CSS IntelliSense" VS Code extension** (`bradlc.vscode-tailwindcss`) for autocomplete of your own tokens.

---

## 6. Layout, Navbar, Footer

**`layouts/Layout.astro`**

- Props: `title`, `description`. Title becomes `{title} | Wolfpack Racing Club`.
- `<!doctype html>` first; `<meta name="viewport" content="width=device-width, initial-scale=1" />`; `<meta name="description">`; `<link rel="canonical" href={new URL(Astro.url.pathname, Astro.site)} />`.
- Body: skip link (`<a href="#main" class="sr-only focus:not-sr-only">Skip to content</a>`), `<Navbar />`, `<main id="main" class="flex-1"><slot /></main>`, `<Footer />`. `<body class="flex min-h-screen flex-col">` keeps the footer at the bottom.

**`components/layout/Navbar.astro`**

- Links come from `siteSettings` in Sanity.
- Active page: `aria-current="page"` when `Astro.url.pathname === link.href`; style with `aria-[current=page]:font-bold`.
- Mobile menu: a `<button>` that toggles the list, in a `<script>` in the component, with `aria-expanded`. Desktop: `hidden md:flex` on the list, `md:hidden` on the button.

**`components/layout/Footer.astro`**

- Social links from `siteSettings`, icons from `assets/icons/`, each link with `aria-label`.
- `mailto:` contact link; `© {new Date().getFullYear()} Wolfpack Racing Club`.

---

## 7. Sections, one pair at a time

For each section type: **schema in `studio/schemaTypes/sections/` + component in `app/src/components/sections/`, same name.** Add it to the page's `sections` array in the schema and to the `_type` → component map in `[...slug].astro`. Re-run TypeGen.

| Section        | Used for                                       |
| -------------- | ---------------------------------------------- |
| `hero`         | Big image + heading + button                   |
| `richText`     | Paragraphs, headings, links, lists (done in step 3) |
| `imageGallery` | Gallery page grid                              |
| `peopleGrid`   | Leadership page                                |
| `faqList`      | FAQs, with `<details>`/`<summary>` (no JS)     |
| `callToAction` | "Come paddle with us" / "Sponsor us" banner    |

Build each one when a page needs it, not all up front.

---

## 8. Content

Type each of the 8 pages into Studio, using the old site's slugs exactly (plan.md §1) and its titles and meta descriptions. Upload images with alt text (plan.md §6). Add `app/src/pages/404.astro` (the only hand-written page).

**Done when:** all 8 URLs + a made-up URL (404) work in `npm run build && npm run preview`.

---

## 9. SEO

**How SEO works with a CMS:** Google never sees Sanity. It crawls the HTML on `www.wolfpackracingclub.org`, which Astro built from Sanity's content. So for Google, what matters is that the HTML keeps the same URLs, titles, descriptions and content. Sanity's job is to give editors fields for those (the `seo` object) and make them required.

- `npx astro add sitemap`, and `public/robots.txt` pointing at `/sitemap-index.xml`.
- Open Graph tags in Layout (`og:title`, `og:description`, `og:image`) for link previews on Facebook/Instagram.
- `SportsOrganization` JSON-LD on the home page.
- `public/_redirects` with the table from plan.md §5.
- Real favicons in `public/`.

---

## 10. Deploy, publish webhook, CI

- Cloudflare Workers static assets, connected to GitHub, PR previews (plan.md §4).
- Sanity webhook → Cloudflare deploy hook, so Publish rebuilds the site (plan.md §3).
- Studio: `cd studio && npx sanity deploy` (hosted at `<name>.sanity.studio`).
- GitHub Action on PRs: `npm ci`, `npm run lint`, `npm run format:check`, `npm run check`, `npm run build`.
- Cloudflare Web Analytics.

---

## 11. Launch

DNS cutover, plan.md §7. Before it: crawl the old site into `legacy-urls.txt` and check every URL returns 200 or 301.

---

## Easy to forget

- **Accessibility:** alt text, skip link, visible focus outlines, colour contrast on `brand`, one `h1` per page, headings in order.
- **Mobile first:** write the phone layout, then add `md:`/`lg:` for bigger screens (`md:` means "from medium up").
- **`EDITING.md`**: a short Studio guide for volunteers.
- **README.md**: replace the Astro template text.
- **No member contact info in Sanity**: the dataset is public.
