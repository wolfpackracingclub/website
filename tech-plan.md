# Tech plan: Astro setup and pages

> Goal: run the site locally and have each URL show a different page. No Sanity, no data, no hosting yet.
> Astro version at time of writing: **7.5** (`npm view astro version`). Checked 2026-12-16.

---

## 1. Prerequisites

- **Node 22.23.4 or newer**, even-numbered releases only (22, 24…). Check with `node -v`.
- A terminal and VS Code. Install the **Astro** VS Code extension for `.astro` syntax highlighting and type checking.

## 2. Create the project

From `~/coding/projects/wolfpack-website`:

```sh
npm create astro@latest -- --template minimal
```

The wizard asks:

- **Where to create it?** `./site` (keeps it next to `plan.md`; the GitHub repo can be just this folder later)
- **Install dependencies?** Yes
- **Initialize git?** Yes

`minimal` gives an empty project with one page, which is what we want to learn on.

## 3. Run it

```sh
cd site
npm run dev
```

Open **http://localhost:4321**. Saving a file reloads the browser automatically. Stop with `Ctrl+C`.

Other scripts you'll use:

| Command           | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm run dev`     | Local dev server with hot reload                      |
| `npm run build`   | Builds the static site into `dist/`                   |
| `npm run preview` | Serves `dist/` locally to check the real build output |

## 4. What's in the project

```
site/
├─ astro.config.mjs     # Astro settings
├─ package.json
├─ tsconfig.json
├─ public/              # copied as-is: favicon, robots.txt, images
└─ src/
   └─ pages/
      └─ index.astro    # the home page, served at /
```

**The key idea: every file in `src/pages/` is a URL.** No router config.

| File                            | URL              |
| ------------------------------- | ---------------- |
| `src/pages/index.astro`         | `/`              |
| `src/pages/leadership.astro`    | `/leadership/`   |
| `src/pages/contact-us.astro`    | `/contact-us/`   |
| `src/pages/gallery/index.astro` | `/gallery/`      |
| `src/pages/gallery/2025.astro`  | `/gallery/2025/` |

Files outside `src/pages/` (components, layouts) never become URLs.

## 5. Anatomy of a `.astro` file

```astro
---
// "Frontmatter": JavaScript/TypeScript that runs at build time, never in the browser.
const title = "Leadership";
const people = ["Captain", "Coach", "Treasurer"];
---

<!-- Template: HTML plus {expressions}, like JSX -->
<h1>{title}</h1>
<ul>
  {people.map((p) => <li>{p}</li>)}
</ul>

<style>
  /* Scoped to this file by default */
  h1 { color: navy; }
</style>
```

Differences from React worth knowing: use `class` not `className`; the output is plain HTML with **zero JavaScript** unless you add a `<script>` or a framework component; `<style>` is scoped automatically.

## 6. Match the old site's URLs

The current site uses trailing slashes (`/leadership/`). Set that now so links are consistent from day one:

```js
// astro.config.mjs
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://www.wolfpackracingclub.org",
  trailingSlash: "always",
  build: { format: "directory" }, // /leadership/ → dist/leadership/index.html
});
```

Restart `npm run dev` after editing the config.

## 7. Add a shared layout

So every page gets the same `<head>`, header and nav without copy-paste.

`src/layouts/Base.astro`:

```astro
---
interface Props {
  title: string;
  description?: string;
}
const { title, description = "Wolfpack Racing Club, Boston dragon boat" } = Astro.props;
---

<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>{title} | Wolfpack Racing Club</title>
    <meta name="description" content={description} />
  </head>
  <body>
    <header>
      <a href="/">Wolfpack Racing Club</a>
      <nav>
        <a href="/about-boston-dragon-boat/">About</a>
        <a href="/boston-dragon-boat-training/">Training</a>
        <a href="/gallery/">Gallery</a>
        <a href="/boston-dragon-boat-faqs/">FAQs</a>
        <a href="/leadership/">Leadership</a>
        <a href="/sponsor-donate/">Sponsor or Donate</a>
        <a href="/contact-us/">Contact</a>
      </nav>
    </header>

    <main>
      <slot /> <!-- each page's content goes here -->
    </main>

    <footer>© Wolfpack Racing Club</footer>
  </body>
</html>
```

`<slot />` works like `children` in React. `Astro.props` is how a component reads its props.

## 8. Make the pages

Replace `src/pages/index.astro`:

```astro
---
import Base from "../layouts/Base.astro";
---

<Base title="Home">
  <h1>Wolfpack Racing Club</h1>
  <p>Boston dragon boat team.</p>
</Base>
```

Then create one file per page, same pattern. Names match the current site exactly:

```
src/pages/
├─ index.astro                        → /
├─ about-boston-dragon-boat.astro     → /about-boston-dragon-boat/
├─ boston-dragon-boat-training.astro  → /boston-dragon-boat-training/
├─ gallery.astro                      → /gallery/
├─ boston-dragon-boat-faqs.astro      → /boston-dragon-boat-faqs/
├─ leadership.astro                   → /leadership/
├─ sponsor-donate.astro               → /sponsor-donate/
├─ contact-us.astro                   → /contact-us/
└─ 404.astro                          → shown for any unknown URL
```

Example `src/pages/leadership.astro`:

```astro
---
import Base from "../layouts/Base.astro";
---

<Base title="Leadership">
  <h1>Leadership</h1>
  <p>Placeholder text. Real content comes later.</p>
</Base>
```

Example `src/pages/404.astro`:

```astro
---
import Base from "../layouts/Base.astro";
---

<Base title="Page not found">
  <h1>Page not found</h1>
  <p><a href="/">Back to home</a></p>
</Base>
```

Links are plain `<a href="...">` tags. There's no `<Link>` component; each click is a normal page load of a static HTML file.

## 9. Check it works

1. `npm run dev`, open http://localhost:4321.
2. Click every nav link; each URL should show its own heading.
3. Visit a made-up URL like `/nope/`: you should see the 404 page.
4. `npm run build`, then `npm run preview`, and click through again. `dist/` should contain one `index.html` per page folder.

Done when all 8 URLs load their own page in both dev and preview.

## 10. Optional next steps (still no CMS)

- **Components:** pull the nav into `src/components/Nav.astro` and import it in the layout.
- **Active link:** in the layout, compare `Astro.url.pathname` to each `href` and add `aria-current="page"`.
- **Global CSS:** put `src/styles/global.css` and `import "../styles/global.css";` in the layout frontmatter.
- **Images:** put files in `src/assets/` and use `import { Image } from "astro:assets";` for automatic resizing.

## References

- Install: https://docs.astro.build/en/install-and-setup/
- Routing: https://docs.astro.build/en/guides/routing/
- Layouts: https://docs.astro.build/en/basics/layouts/
- Components: https://docs.astro.build/en/basics/astro-components/
- Project structure: https://docs.astro.build/en/basics/project-structure/
