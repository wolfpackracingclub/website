# Wolfpack Racing Club: website migration plan

> Status: draft · Owner: Liam
> Scope: move **wolfpackracingclub.org** off WordPress onto code. **Design comes last** and is out of scope.

---

## 1. Goals and current site

- **Keep existing URLs** (SEO): same paths, trailing slashes and `www` host, plus redirects for old WP URLs (§5).
- **Non-coders edit content** in Sanity Studio: email invites, no GitHub, drafts + publish (§3).
- **Simple DNS move:** one off-hours cutover; low traffic, so downtime is fine (§7).
- **Free** everywhere, and **GitHub** with PR previews (§4).

**Today (checked 12-16-26):** WordPress 7.2 + BoldGrid on DreamHost; domain at Squarespace Domains. Canonical `https://www.wolfpackracingclub.org/`, trailing slashes. **8 pages, 0 posts.** Contact is a `mailto:info@` link; no donation widget (Zeffy maybe later); no analytics. Socials: Facebook, Instagram, YouTube.

| Page     | Path                            | Page              | Path                        |
| -------- | ------------------------------- | ----------------- | --------------------------- |
| Home     | `/`                             | FAQs              | `/boston-dragon-boat-faqs/` |
| About    | `/about-boston-dragon-boat/`    | Leadership        | `/leadership/`              |
| Training | `/boston-dragon-boat-training/` | Sponsor or Donate | `/sponsor-donate/`          |
| Gallery  | `/gallery/`                     | Contact           | `/contact-us/`              |

---

## 2. Stack (all free)

| Layer     | Choice                                                                                               |
| --------- | ---------------------------------------------------------------------------------------------------- |
| Framework | **Astro 6**, static, no SSR. Content rendered at build; each publish triggers a rebuild. Node 22+    |
| Language  | TypeScript, `.astro` components, GROQ                                                                |
| CMS       | **Sanity** free plan; Studio hosted at `<name>.sanity.studio`, code in `studio/`                     |
| Hosting   | **Cloudflare** Workers static assets (or Pages)                                                      |
| DNS       | **Cloudflare DNS**; registration stays at Squarespace                                                |
| Repo / CI | **GitHub**, club-owned org                                                                           |
| Analytics | **Cloudflare Web Analytics** (cookieless)                                                            |

Cloudflare owns Astro since Jan 2026 (Astro stays MIT), so it's the best-supported host.

---

## 3. CMS: Sanity

Chosen for built-in **draft → publish**. Editors sign in by email invite. Studio is hosted by Sanity, so the site has no `/admin`, React or SSR. Images come from Sanity's CDN (resized, WebP/AVIF).

**Free plan (Dec 2026):** 20 seats, 2 roles (Admin, Viewer), 2 **public** datasets, 10k docs, 250k API / 1M CDN requests per month, 100 GB bandwidth and assets, 2 webhooks, 3-day draft history. Growth is $15/seat/month; there's also a non-profit plan.

**Watch out for:**

- Every editor is an **Admin**, so keep the list short. Schema lives in Git.
- The dataset is **public**: store only what's on the site (no member contact info).
- Content lives outside Git: monthly `sanity dataset export` Action. Doesn't hurt.

### Content model (draft)

TBD
The main idea is we will do a page-builder model where the entire page is built out from other types. The entire site will be CMS driven

Each type will have a required alt text and SEO description are enforced with schema validation.

### Astro + Sanity

`@sanity/client` (`dataset: "production"`, `useCdn: false`; not `@sanity/astro`, which pulls in React and the Studio). Typed GROQ via `defineQuery` + Sanity TypeGen; `[...slug].astro` builds every `page` slug with `getStaticPaths()`. Portable Text via `astro-portabletext`, images via `@sanity/image-url` (`auto=format`, set widths).

### Publish → live (set up before launch)

`Publish → Sanity webhook → Cloudflare deploy hook → build + deploy` (live in 1–2 min).

1. **Cloudflare:** Worker → Settings → Builds → **Deploy Hooks** → branch `main` → copy URL.
2. **Sanity:** sanity.io/manage → API → **Webhooks**: URL = hook, `POST`, dataset `production`, trigger Create/Update/Delete, filter `_type in ["types we have (TBD)"]`, drafts **off** (only Publish rebuilds).
3. **GitHub:** store the URL as secret `CLOUDFLARE_DEPLOY_HOOK`.
4. **Test:** publish an edit, confirm it goes live.

The hook URL lets anyone trigger builds; keep it in the password manager, and recreate it if it leaks. **Fallback:** "Rebuild site" `workflow_dispatch` Action (Actions tab → Run workflow) that POSTs the same hook.

**Alternatives:** Pages CMS (no real draft/publish; fallback if Sanity's free plan changes), Sveltia/Decap (editors need GitHub), Keystatic (needs SSR + React), TinaCMS (2 free users).

---

## 4. Hosting and GitHub

**Cloudflare free:** unlimited static bandwidth, 500 builds/month, 20k files, 2,000 `_redirects` rules, PR previews, SSL. Use Workers static assets (`wrangler.jsonc`, `assets.directory = "./dist"`) via Workers Builds. Custom domains need the zone on Cloudflare, hence the DNS move.

- **Org:** free club GitHub org, 2+ admins. **Repo:** `website`, public so we can use certain GitHub protections; no secrets in it.
- **Flow:** `main` = production, protected. Branch → PR → Cloudflare preview → squash-merge. Content edits never touch Git; schema changes in `studio/` go through PRs, then `sanity deploy`.
- **CI:** `npm ci`, `astro check`, `astro build`, plus a check that every URL in `legacy-urls.txt` returns 200/301.
- **Upkeep:** monthly dataset backup, monthly Dependabot. Docs: `README.md`, `EDITING.md` (volunteer guide).
- **Accounts:** GitHub, Cloudflare, Squarespace and Sanity on a shared club address (e.g. `web@`), credentials in the club password manager.

---

## 5. Keeping URLs (SEO)

```js
// astro.config.mjs
export default defineConfig({
  site: "https://www.wolfpackracingclub.org",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [sitemap()],
});
```

Each `page` slug equals its current path; changing a slug needs a redirect.

### Redirects (`public/_redirects`, all 301)

| Old URL                                            | New URL                                                    | Checked?            |
| -------------------------------------------------- | ---------------------------------------------------------- | ------------------- |
| `wolfpackracingclub.org/*` (apex)                  | `www.` same path (Cloudflare Redirect Rule)                | —                   |
| `/wp-sitemap.xml`, `/sitemap.xml`, `/wp-sitemap-*` | `/sitemap-index.xml`                                       | Yes                 |
| `/home/`, `/about/`                                | `/`, `/about-boston-dragon-boat/`                          | Yes                 |
| Attachment pages, e.g. `/gallery/img_2630/`        | parent page, or `/gallery/`                                | Yes (Liam)          |
| `/wp-content/uploads/*`                            | `/gallery/`; 1:1 to Sanity URL if Search Console shows traffic | URLs yes, traffic no |
| `/?page_id=*`, `/?attachment_id=*`                 | matching page, `/gallery/`                                 | Standard WP         |
| `/feed/`, `/wp-admin/*`, `/wp-login.php`, `/xmlrpc.php` | `/`                                                   | Standard WP         |

**Images:** the new site has no per-image pages, no comments, and images aren't clickable; they come from Sanity inline. Attachment-page redirects are generated one per image by the export script (§6), not a `/gallery/*` wildcard (which would catch `/gallery/` itself).

### SEO checklist

- [ ] Copy each page's title + meta description into Sanity.
- [ ] `www` canonical with trailing slash; sitemap + `robots.txt`; OG tags; `SportsOrganization` JSON-LD; custom 404.
- [ ] Before launch: crawl old site (Screaming Frog free) + Search Console top pages → `legacy-urls.txt`.
- [ ] After launch: submit sitemap to Google and Bing; watch 404s for a few weeks.

---

## 6. Images from WordPress

Text is typed into Studio by hand. Only images and redirects are scripted.

1. **Back up** WordPress (DreamHost files + DB) to the club Drive.
2. **`scripts/export-wp.mjs`:** `GET /wp-json/wp/v2/media` (paged) → download originals to `migration/media/` (git-ignored) and write attachment-page redirects; `GET /wp-json/wp/v2/pages` → IDs for `?page_id=` redirects.
3. **Upload** the images worth keeping in Studio, with alt text.

---

## 7. DNS cutover (one off-hours session, e.g. 4am)

1. Add the zone to Cloudflare. Glance at the imported MX/TXT records.
2. Turn off **DNSSEC** at Squarespace if it's on (otherwise the domain breaks after the switch).
3. Switch nameservers in Squarespace to Cloudflare's.
4. When the zone is Active, attach `www` and apex as custom domains on the Worker; add the apex → `www` rule.
5. Run the redirect check and a test publish.
6. Later: re-enable DNSSEC in Cloudflare; cancel DreamHost (any mailboxes there go with it).

---

## 8. Sources (checked Dec 2026)

- Astro 6: https://astro.build/blog/astro-6 · Cloudflare acquires Astro: https://blog.cloudflare.com/astro-joins-cloudflare/
- Cloudflare Workers vs Pages: https://developers.cloudflare.com/workers/static-assets/compatibility-matrix · custom domains: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/ · deploy hooks: https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks
- Cloudflare free tier: https://gautamkhorana.com/blog/cloudflare-pages-pricing-free-tier-2026/ · nameservers: https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/ · DNSSEC: https://developers.cloudflare.com/dns/dnssec/
- Sanity pricing: https://www.sanity.io/pricing · webhooks: https://www.sanity.io/docs/content-lake/webhooks · Astro: https://www.sanity.io/docs/astro/configure-sanity-astro
- Alternatives: https://pagescms.org/ · https://tina.io/pricing · https://www.bitdoze.com/best-headless-cms-for-astro/
