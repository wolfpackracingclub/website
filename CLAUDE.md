# Wolfpack Racing Club website

Static Astro site (`app/`) with content from Sanity (`studio/`). Plans: `plan.md` (decisions), `build-steps.md` (build order and file tree). Follow the conventions below without re-asking; if something isn't covered, pick the simplest option that fits them and say what you picked.

## Running things

- Node from `.nvmrc`: run `nvm use` first. Each of `app/` and `studio/` has its own `package.json`; run npm commands inside the folder.
- npm only (not pnpm/yarn). Tooling goes in `devDependencies`; anything the build needs to produce the site goes in `dependencies`.
- Before calling work done, in `app/`: `npm run lint`, `npm run check`, `npm run build`.

## Where files go (`app/src/`)

| What | Where |
| --- | --- |
| Site chrome (Navbar, Footer) | `components/layout/` |
| Page-builder blocks, one per Sanity section type | `components/sections/` |
| Small reusable pieces (Button, Container, SanityImage) | `components/ui/` |
| The page shell (`<html>`, `<head>`) | `layouts/Layout.astro` (the only layout) |
| GROQ queries | `lib/sanity/queries.ts` (never inline in components) |
| Sanity client helpers (image URLs) | `lib/sanity/` |
| Sanity TypeGen output | `lib/sanity/types.ts` (generated, don't hand-edit) |
| Other helpers | `lib/utils.ts`; split into `lib/<topic>.ts` past ~100 lines |
| Icons | `assets/icons/*.svg`, imported as components: `import Instagram from "../../assets/icons/instagram.svg"` |
| Logo and other images used in code | `assets/images/` (content images live in Sanity) |
| Static files served as-is (favicons, robots.txt, `_redirects`) | `app/public/` |
| Tailwind import and theme tokens | `styles/global.css` (the only CSS file) |

- Group by what a thing is, never by page. Pages are Sanity documents, not files.
- `pages/` holds only `[...slug].astro` and `404.astro`. Don't add hand-written pages.
- No folder nesting beyond what's listed. No `index.ts` barrel files.

## Studio (`studio/schemaTypes/`)

- `documents/`: `page`, `siteSettings` (a singleton).
- `sections/`: one file per section type; the same name as its component (`hero.ts` ↔ `Hero.astro`, `faqList.ts` ↔ `FaqList.astro`).
- `objects/`: reusable fields (`seo`, `link`, `imageWithAlt`).
- A new section is always built as a pair: schema + component in the same change, wired into `page.sections` and the `_type` → component map in `[...slug].astro`, then TypeGen re-run.
- Section types are named for their shape, not their content: `textSection`, not `whoAreWe`. The content ("Who are we") is a field value editors type.
- Never add our own id/key fields; Sanity provides `_id` (documents) and `_key` (array items). Use `_key` as the key when looping over arrays.
- Links and buttons use the `link` object: `label`, either an internal reference to a `page` (preferred: it survives slug changes) or an external URL, and a `variant` chosen from a fixed list. The list in the schema and the `Button.astro` variant union must match; TypeGen enforces it.
- Nav links, social links and footer text live in `siteSettings`. Fixed interface text (e.g. "Skip to content", "Open menu") is hardcoded in components; no i18n setup until translations are actually needed.
- Every image field requires `alt`. Every page requires `seo.description`.
- The home page is the `page` with slug `home`, served at `/`.
- The dataset is public: never store member contact info.

## Naming

- Components and layouts: `PascalCase.astro`.
- TypeScript files and Sanity schema names: `camelCase`.
- Icons and images: `kebab-case.svg`.
- Sanity slugs match the old site's URLs exactly (see `plan.md` §1). Changing a slug needs a redirect in `public/_redirects`.

## Components

- Every component declares `interface Props` (exactly that name) and reads `Astro.props`.
- Section props use the shape of the Sanity query result (TypeGen types), so data passes straight through.
- Styling: Tailwind utility classes only. Brand values come from `@theme` tokens in `global.css` (`bg-brand`, not `bg-[#c8102e]`). `@apply` only inside `@layer base`. Repeated class lists become a `ui/` component.
- Same data, different look: if only styling differs (colours, spacing, size), use one component with a `variant` prop (a string union, e.g. `"light" | "dark"`), and look the classes up in a `variant → classes` object. If the markup or behaviour differs (accordion vs grid), make separate components that take the same data type. Split once a variant needs `if` branches around markup.
- Content shown in more than one place is a Sanity **document** that sections reference (edit once, appears everywhere); content used once is an inline object.
- No component `<style>` blocks unless Tailwind can't do it.
- No client-side JavaScript except small `<script>` tags for interaction (the mobile menu). No UI framework (React etc.).
- Mobile first: base classes for phones, `md:`/`lg:` for larger screens.
- Accessibility: semantic elements (`nav`, `main`, `footer`, `button` for actions, `a` for links), `alt` on images, `aria-label` on icon-only links, `aria-current="page"` on the active nav link, no removed focus outlines.

## URLs

- Internal links are plain `<a href>` with a trailing slash: `/leadership/`.
- `trailingSlash: "always"`; canonical host `https://www.wolfpackracingclub.org`.
