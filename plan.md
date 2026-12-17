# Wolfpack Racing Club: website migration plan

> Status: draft · Owner: Liam
> Scope: moving **wolfpackracingclub.org** off WordPress and onto code. **Design is out of scope** for now and comes last.

---

## 1. Goals and constraints

| #   | Constraint                      | How this plan handles it                                                                                   |
| --- | ------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1   | **Keep existing URLs** (SEO)    | Same paths, same trailing slashes, same `www` host. Redirects for everything WordPress used to serve (§6). |
| 2   | **Non-coders can edit content** | Sanity Studio: editors invited by email, no GitHub account; drafts and publish built in (§3).              |
| 3   | **Don't break club email**      | Audit email first. DNS moves only after every mail record is copied and checked (§8).                      |
| 4   | **Free (or nonprofit-free)**    | Every piece below has a $0 tier that fits a site this size.                                                |
| 5   | **GitHub**                      | One repo, PRs with preview deploys (§5).                                                                   |

### What exists today 12-16-26

- WordPress 7.2 with the **BoldGrid** page builder, hosted on **DreamHost**. Domain registered at **Squarespace Domains**.
- Canonical host is **`https://www.wolfpackracingclub.org/`**, with trailing slashes.
- **8 pages, 0 posts** (from `wp-sitemap.xml` and the REST API):

| Page              | Path                            |
| ----------------- | ------------------------------- |
| Home              | `/`                             |
| About             | `/about-boston-dragon-boat/`    |
| Training          | `/boston-dragon-boat-training/` |
| Gallery           | `/gallery/`                     |
| FAQs              | `/boston-dragon-boat-faqs/`     |
| Leadership        | `/leadership/`                  |
| Sponsor or Donate | `/sponsor-donate/`              |
| Contact           | `/contact-us/`                  |

- No contact form plugin. Contact is a `mailto:info@wolfpackracingclub.org` link.
- No donation widget yet (Zeffy may come later). No visible analytics script.
- Socials: Facebook, Instagram, YouTube.

The site is small, so this is a **content move plus a DNS move**. The DNS move is where the risk is.

---

## 2. Target stack

| Layer     | Choice                                                                                                                                        | Cost      |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Framework | **Astro 6** (static output, no SSR adapter needed - CMS content is rendered on server art build and each CMS change should trigger a rebuild) | Free, MIT |
| Language  | TypeScript, `.astro` components, GROQ queries                                                                                                 | —         |
| Content   | **Sanity Content Lake** (free plan). Astro fetches it at build time with `@sanity/astro`; rich text is Portable Text                          | Free      |
| CMS       | **Sanity Studio**, hosted free at `<name>.sanity.studio` (code lives in `studio/` in the repo). Alternative: Pages CMS (§3)                   | Free      |
| Hosting   | **Cloudflare** (Workers static assets, or Pages)                                                                                              | Free      |
| DNS       | **Cloudflare DNS** (nameservers move from Squarespace; registration stays at Squarespace)                                                     | Free      |
| Repo / CI | **GitHub** (free organization owned by the club)                                                                                              | Free      |
| Analytics | **Cloudflare Web Analytics** (cookieless, no banner needed)                                                                                   | Free      |
| Runtime   | Node **22+** (Astro 6 requirement)                                                                                                            | —         |

Context: Cloudflare acquired the Astro company in January 2026, and Astro 6 (March 2026) ships a rebuilt Cloudflare adapter. Astro stays MIT. For a static site that mostly means Cloudflare is the best-supported host.

---

## 3. CMS: Sanity

**Decision (2026-12-17):** use **Sanity** on its free plan, mainly for its built-in **drafts → publish** flow. Editors work on a draft, preview it, and only "Publish" changes the live content.

### Why Sanity

- **Drafts and publish built in.** Nothing goes live until someone presses Publish.
- **Editors don't need GitHub.** They're invited by email and sign in with Google, GitHub or email/password.
- **Studio is hosted free** by Sanity (`sanity deploy` → `wolfpack.sanity.studio` or similar), so the Astro site stays fully static with no `/admin` route, no React and no SSR.
- **Structured content.** Leadership, FAQs and gallery albums are real documents with fields, so editors fill forms and can't break the layout.
- **Image CDN** with resizing and WebP/AVIF on the fly.

### Free plan (checked Dec 2026)

| Limit                                                   | Free                          | Fits us?                                           |
| ------------------------------------------------------- | ----------------------------- | -------------------------------------------------- |
| User seats                                              | 20 (Viewers don't use a seat) | Yes                                                |
| Roles                                                   | 2: Administrator and Viewer   | See risk below                                     |
| Datasets                                                | 2, **public only**            | Yes (`production` + `staging`)                     |
| Documents                                               | 10,000                        | Yes, by a lot                                      |
| API requests                                            | 250k/month; CDN API 1M/month  | Yes. Static builds only call the API at build time |
| Bandwidth / assets                                      | 100 GB/month / 100 GB stored  | Yes                                                |
| Webhooks                                                | 2 GROQ-powered webhooks       | Uses 1 for the publish → deploy hook               |
| Draft change history                                    | 3 days                        | OK                                                 |
| Scheduled publishing, content releases, comments, tasks | Not included                  | Not needed now                                     |

Paid tier is Growth at $15/seat/month. Sanity also has a **non-profit plan** for eligible orgs. Worth applying to if we ever need more roles or history.

### Risks and how we handle them

- **Every editor is an Administrator** on the free plan (only Admin and Viewer roles exist). Keep the editor list short, and keep the schema in Git so nobody can change the content model from the Studio.
- **Public dataset:** anything in Sanity can be read through the API. Store only what's already public on the website. No member emails, phone numbers or waivers.
- **Content lives in Sanity, not Git.** Back it up with `sanity dataset export` from a scheduled GitHub Action (monthly, artifact or club Drive) -- Doesn't hurt
- **Publishing depends on a webhook.** If a rebuild ever fails, use the fallback button (see "Rebuilds" below).

### Content model (draft)

TBD
The main idea is we will do a page-builder model where the entire page is built out from other types. The entire site will be CMS driven

Each type will have a required alt text and SEO description are enforced with schema validation.

### How Astro gets the content

- `@sanity/astro` integration with `projectId`, `dataset: "production"`, `useCdn: false` (fresh data at build).
- Pages query with GROQ through `sanityClient` from `sanity:client` in each `.astro` file's frontmatter. `[...slug].astro` uses `getStaticPaths()` over all `page` slugs.
- Portable Text rendered with `astro-portabletext`; images through `@sanity/image-url` with explicit widths and `auto=format`.
- No embedded Studio, so no `@astrojs/react` in the site.

### Rebuilds: publish → live automatically

Because the site is static, content goes live on the next build. **From launch, every Publish in Sanity triggers a rebuild automatically**, so editors never need GitHub or Cloudflare access. Changes are live about 1–2 minutes after Publish.

```
Editor presses Publish in Sanity Studio
  → Sanity GROQ webhook (production dataset, published docs only)
  → POST to Cloudflare Workers Builds deploy hook
  → Cloudflare builds main (Astro fetches fresh content) and deploys
```

**Setup (Phase 3, tested on the `*.workers.dev` preview before launch):**

1. **Cloudflare:** Workers & Pages → the site's Worker → **Settings → Builds → Deploy Hooks** → name it `sanity-publish`, branch `main` → Create → copy the URL. (Requires the Worker to be connected to the GitHub repo via Workers Builds. On Cloudflare Pages it's Settings → Builds → Deploy hooks; same idea.)
2. **Sanity:** sanity.io/manage → project → **API → Webhooks → Create webhook**:
   - Name: `Rebuild site on publish`
   - URL: the deploy hook URL · Method: `POST` · Dataset: `production`
   - Trigger on: **Create, Update, Delete** (unpublish counts as delete)
   - Filter: `_type in ["types we have (TBD)"]`
   - "Drafts and versions": **off** (default), so saving a draft doesn't rebuild; only Publish does
   - Projection: `{_id, _type}` (the hook ignores the body; keep it small)
3. **GitHub:** save the same URL as repo secret `CLOUDFLARE_DEPLOY_HOOK` for the fallback button.
4. **Test:** publish a small FAQ edit, watch the build appear in Cloudflare → Builds, confirm the change on the site. Unpublish it and confirm it disappears.

**Behaviour to know:**

- Several quick publishes don't pile up: if a build is still queued, Cloudflare reuses it. Limits are 10 builds/minute per Worker, far above what we'll hit, and well inside 500 builds/month on the free plan.
- Sanity retries a failed call twice, 30 seconds apart.
- **The hook URL is a secret** (anyone with it can trigger builds). Keep it only in Sanity, the GitHub secret and the club password manager. If it leaks, delete the hook in Cloudflare, create a new one, and update both places.
- Uses 1 of Sanity's 2 free webhooks.

**Fallback: manual "Rebuild site" button.** A GitHub Actions workflow (`workflow_dispatch`, no schedule) that POSTs the same deploy hook. It lives in the repo on GitHub: **Actions tab → "Rebuild site" → Run workflow**, and needs write access to the repo. Use it only if a webhook delivery failed (check sanity.io/manage → Webhooks → attempts log) or after changing build settings.

### Alternatives considered

|                     | Why not now                                                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pages CMS**       | Free, email-invite editors, content stays as Markdown in Git. No real draft/publish step (each save is a commit to the live branch). Good fallback if Sanity's free plan changes. |
| Sveltia / Decap CMS | Free, Git-based, but editors need GitHub accounts.                                                                                                                                |
| Keystatic           | Needs SSR + React in the site.                                                                                                                                                    |
| TinaCMS             | Free for only 2 users.                                                                                                                                                            |

---

## 4. Hosting

### Recommendation: **Cloudflare**, with DNS moved to Cloudflare

- **Free plan:** unlimited static requests and bandwidth, 500 builds/month, 20,000 files per site, 25 MiB per file, `_redirects` up to 2,000 static rules. A club site will not get near these.
- Built-in redirects (`_redirects` file), headers (`_headers`), preview URL per PR, free SSL, free Web Analytics.
- **Workers vs Pages:** Cloudflare is putting new features into **Workers with static assets**, and both serve static files for free. Use **Workers static assets** (`wrangler.jsonc` with `assets.directory = "./dist"`) and connect the repo with Workers Builds. Plain Pages is fine too if it's easier to set up. Moving between them later is small.
- Workers custom domains need the zone **active on Cloudflare**, which also makes the bare-domain (apex) setup clean. That is why DNS moves (§8).
- **Nonprofit extras:** Cloudflare's Project Galileo is for at-risk civic groups and isn't needed here. The free plan covers us.

### Alternatives considered

| Host         | Free tier                             | Why not first choice                                                |
| ------------ | ------------------------------------- | ------------------------------------------------------------------- |
| Netlify      | Free tier (check current limits)      | Fine, but tighter limits than Cloudflare; DNS/email story no better |
| Vercel       | Hobby plan is **non-commercial only** | A club taking donations/dues is a grey area                         |
| GitHub Pages | Free                                  | No server-side redirects (only meta-refresh), no PR previews        |

---

## 5. GitHub workflow

- **Repo owner:** create a free GitHub **organization** for the club (e.g. `wolfpack-racing-club`) so the site doesn't depend on one person's account. Add at least 2 admins.
- **Repo:** `wolfpack-website`. Private or public both work with Cloudflare; public is fine (no secrets in it).
- **Branches:**
  - `main` = production. Protected: PRs required for code changes, status checks must pass.
  - Feature branches → PR → Cloudflare preview URL → review → squash-merge.
  - **Content edits don't touch Git.** They live in Sanity and go live on the next build (§3, Rebuilds).
  - **Schema changes** (in `studio/`) go through PRs like code, then `sanity deploy` publishes the new Studio.
- **CI (GitHub Actions, free):** on every PR run `npm ci`, `astro check`, `astro build`, plus a **link/redirect check** that fetches every URL in `redirects/legacy-urls.txt` against the preview and fails if any isn't 200 or 301.
- **Deploys:** Cloudflare builds on push to `main` (Workers Builds / Pages Git integration), with preview URLs for PRs. Content changes rebuild automatically through the Sanity publish webhook → Cloudflare deploy hook (§3, Rebuilds). The manual "Rebuild site" workflow (Actions tab) is the fallback; it reads the hook URL from the `CLOUDFLARE_DEPLOY_HOOK` secret.
- **Backups:** monthly `sanity dataset export` from a scheduled Action.
- **Dependabot** for npm updates, monthly.
- **Docs:** `README.md` (dev setup), `EDITING.md` (screenshot guide for volunteers), this `plan.md`.

### Accounts the club should own (not personal)

Use a shared club address (e.g. `web@wolfpackracingclub.org`) for: GitHub org, Cloudflare account, Squarespace Domains, Sanity organization. Keep credentials in the club's password manager, and give a second board member access.

---

## 6. Keeping URLs (SEO)

### Astro settings that match WordPress exactly

```js
// astro.config.mjs
export default defineConfig({
  site: "https://www.wolfpackracingclub.org",
  trailingSlash: "always",
  build: { format: "directory" }, // /leadership/ → dist/leadership/index.html
  integrations: [sitemap()],
});
```

Every page keeps its exact path. Pages are built from Sanity `page` documents whose `slug` equals the current path (e.g. `boston-dragon-boat-faqs`). Add a schema rule so slugs can't be changed casually; a changed slug needs a matching redirect.

### Redirect map (`public/_redirects`)

| Old URL                                            | New URL                                     | Code | Why                                                                         |
| -------------------------------------------------- | ------------------------------------------- | ---- | --------------------------------------------------------------------------- |
| `https://wolfpackracingclub.org/*`                 | `https://www.wolfpackracingclub.org/:splat` | 301  | Keep `www` canonical (use a Cloudflare **Redirect Rule** for the host part) |
| `/wp-sitemap.xml`, `/sitemap.xml`, `/wp-sitemap-*` | `/sitemap-index.xml`                        | 301  | Old sitemap URLs Google knows                                               |
| `/?page_id=*`                                      | matching page                               | 301  | WordPress short links (map each ID from the export)                         |
| `/feed/`, `/comments/feed/`                        | `/`                                         | 301  | No blog, so send to home                                                    |
| `/wp-admin/*`, `/wp-login.php`, `/xmlrpc.php`      | `/`                                         | 301  | Bots will keep trying; keep logs clean                                      |
| `/wp-content/uploads/*`                            | Sanity CDN image URL, or `/gallery/`        | 301  | Images Google Images has indexed (see below)                                |
| `/home/`, `/about/` etc.                           | real page                                   | 301  | Only if Search Console shows them getting traffic                           |

**Image URLs:** Old images live at `/wp-content/uploads/YYYY/MM/file.jpg`. Export the media list, and for any image with backlinks or Google Images traffic, add a 1:1 redirect to its new Sanity CDN URL (the import script records the mapping). Everything else can fall through to a friendly 404.

### SEO checklist

- [ ] Copy each page's **title and meta description** (BoldGrid/Yoast if present) into the page's SEO fields in Sanity.
- [ ] `<link rel="canonical">` on every page, absolute `www` URL with trailing slash.
- [ ] `@astrojs/sitemap` + `robots.txt` pointing to `/sitemap-index.xml`.
- [ ] Open Graph / Twitter tags; `SportsOrganization` JSON-LD on the homepage.
- [ ] Custom `404.astro` with nav links.
- [ ] **Before launch:** export Search Console's top pages and links, and crawl the old site (Screaming Frog free covers 500 URLs) to get `legacy-urls.txt`.
- [ ] **After launch:** submit the new sitemap in Google Search Console and Bing Webmaster Tools, and watch Coverage for 404s for 4 weeks.

---

## 7. Content export from WordPress

With 8 pages, a **scripted export → import into Sanity + hand cleanup** beats a big import tool. BoldGrid markup is noisy, so each page needs a human pass anyway.

1. **Full backup first** (DreamHost panel): files + database dump. Keep it in the club's Drive. It's the rollback.
2. **Tools → Export → All content** in WP admin (WXR XML). Keep it in the repo under `migration/` (git-ignored if it has emails).
3. **Pull pages and media via the REST API** with a small Node script in `scripts/export-wp.mjs`:
   - `GET /wp-json/wp/v2/pages?per_page=100` → title, slug, content, excerpt, `id` (for the `?page_id=` redirects).
   - `GET /wp-json/wp/v2/media?per_page=100` (paged) → download every original into `migration/media/` (git-ignored).
4. **Import into Sanity** with `scripts/import-to-sanity.mjs` (`@sanity/client` with a write token kept in `.env`, never committed):
   - Strip BoldGrid wrapper divs and inline styles, then convert HTML → Portable Text with `@portabletext/block-tools`.
   - Upload images as Sanity assets, and save an old-URL → Sanity-URL map for the §6 redirects.
   - Import into the `staging` dataset first; when it looks right, import into `production`.
5. **Clean by hand in Studio:** split Leadership into `leader` documents and FAQs into `faq` documents, so editors get one form per person or question. Fix links to point at relative paths. Add alt text.
6. **Gallery:** check whether images are in the WP media library or only on Instagram/Facebook. Bring over only the best set; Sanity's image CDN resizes them.
7. **Diff check:** for each page, compare the old and new text side by side before launch.

---

## 8. DNS cutover without breaking email

This is the one step that can hurt. The rule: **copy every record to Cloudflare first, verify, then switch nameservers. Move the website last, as a separate change.**

### 8a. Email audit (do this first, before anything else)

Find out where `@wolfpackracingclub.org` mail actually lives. Check:

- **MX records** → DreamHost (`mx1/mx2.dreamhost.com`)? Google (`smtp.google.com` / `aspmx.l.google.com`)? Microsoft? Squarespace/Google Workspace?
- **SPF** (`TXT v=spf1 …`), **DKIM** (`<selector>._domainkey` TXT/CNAME), **DMARC** (`_dmarc` TXT).
- Any other records: Google site verification, Zeffy/Mailchimp/Stripe verification, `autoconfig`, `webmail` CNAMEs.

Tools: `dig MX wolfpackracingclub.org`, `dig TXT wolfpackracingclub.org`, `dig TXT _dmarc.wolfpackracingclub.org`, and the DNS page in Squarespace Domains (it shows the source of truth). **Screenshot or export the whole zone** before touching it.

### 8b. If email is hosted at **DreamHost** (likely for `info@`)

Cancelling DreamHost would delete the mailboxes. So move mail _before_ cancelling hosting. Options:

| Option                              | Cost                                                                                                                                       | Notes                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Google Workspace for Nonprofits** | Free if the club qualifies for Google for Nonprofits (in the US this usually means 501(c)(3) status; confirm on Google's eligibility page) | Real mailboxes, shared drives, calendar. Best long-term if eligible.                                                                  |
| **Cloudflare Email Routing**        | Free                                                                                                                                       | Forwarding only (`info@` → board members' Gmail). Sending "as" `info@` needs Gmail SMTP setup. Simplest if nobody needs a real inbox. |
| Zoho Mail free                      | Free (small team)                                                                                                                          | Real mailboxes; fallback if Google isn't an option.                                                                                   |
| Keep DreamHost mail-only            | Paid                                                                                                                                       | Least work, but you keep paying DreamHost.                                                                                            |

Migrate old mail (Google Workspace has a data migration tool; or IMAP copy) and keep DreamHost running until mail has worked on the new provider for 2+ weeks.

### 8c. If email is already on Google/Microsoft

Nothing moves. Just copy the MX/SPF/DKIM/DMARC records exactly into Cloudflare.

### 8d. Cutover steps

1. **T-7 days:** In Squarespace DNS, lower TTLs to 300s where it lets you.
2. **T-7 days:** Add the zone to Cloudflare (free plan). Cloudflare auto-imports records. **Check every record by hand against the export from 8a**. Auto-import misses DKIM selectors it doesn't know about.
   - **MX, SPF, DKIM, DMARC, verification TXT: "DNS only" (grey cloud).** Never proxy mail records.
   - Leave `@` and `www` A/CNAME **pointing at DreamHost** for now, so nothing changes yet.
3. **T-3 days:** If **DNSSEC** is on at Squarespace, turn it off and wait for the DS record to expire (otherwise the domain stops resolving after the nameserver change).
4. **Day 0 (nameservers):** In Squarespace Domains, set custom nameservers to the two Cloudflare gives you. The website still points at DreamHost, so visitors see no change.
5. **Day 0–2:** Test mail both ways (send to and from `info@`, from Gmail and Outlook). Check SPF/DKIM/DMARC pass with mail-tester.com or Gmail "Show original". Wait until Cloudflare shows the zone **Active**.
6. **Day 2+:** Turn DNSSEC on in Cloudflare and add the DS record at Squarespace.
7. **Launch day (website):** Attach `www.wolfpackracingclub.org` and `wolfpackracingclub.org` as custom domains on the Cloudflare Worker/Pages project, and add the apex → `www` Redirect Rule. Run the redirect check against production, then publish a test edit in Sanity and confirm the webhook rebuild reaches the live `www` site.
8. **Rollback:** pointing `www`/`@` back at DreamHost is one DNS edit with 300s TTL. Keep DreamHost alive for 30 days after launch.
9. **After 30 days clean:** export final backups, then cancel DreamHost **hosting** (only after mail is confirmed off it).

Registration can stay at Squarespace. Optionally transfer to Cloudflare Registrar later (at-cost renewal, no markup), but it's a separate, unhurried step.

---

## 9. Phased timeline

Assumes a volunteer pace of a few hours a week. Dates are targets.

| Phase                                              | When                                               | Work                                                                                                                                                                                 | Done when                                                                                                    |
| -------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| **0. Audit & accounts**                            | Week 1 (late Dec)                                  | Email audit (§8a), DNS zone export, WP backup, Search Console access, crawl old URLs. Create club GitHub org, Cloudflare account, shared `web@` login.                               | We know where email lives and have a full URL list.                                                          |
| **1. Scaffold**                                    | Weeks 2–3 (Jan)                                    | `npm create astro@latest`, TypeScript strict, Sanity project + `studio/` with schemas, `@sanity/astro`, plain unstyled layout, sitemap, `_redirects`, CI, deploy to `*.workers.dev`. | Preview site builds on every PR.                                                                             |
| **2. Content**                                     | Weeks 3–5 (Jan)                                    | Export + Sanity import scripts, 8 pages into `staging` then `production`, split leadership/FAQs, images, redirect map, SEO metadata.                                                 | Every old URL returns 200 or 301 on preview.                                                                 |
| **3. CMS**                                         | Week 5–6 (early Feb)                               | `sanity deploy` the Studio, invite 1–2 non-coder board members, Sanity publish webhook → Cloudflare deploy hook (+ manual fallback button), dataset backup, write `EDITING.md`.      | A volunteer drafts and publishes a FAQ, and it's live in about 2 minutes with nobody else touching anything. |
| **4. Email move** _(only if mail is on DreamHost)_ | Weeks 4–8, in parallel                             | Pick provider (§8b), set up, migrate mail, run both for 2 weeks.                                                                                                                     | Mail works without DreamHost.                                                                                |
| **5. DNS to Cloudflare**                           | Week 7 (Feb)                                       | §8d steps 1–6. Website still on WordPress.                                                                                                                                           | Zone active, mail tested both ways.                                                                          |
| **6. Launch**                                      | Week 8 (late Feb), well before the paddling season | §8d step 7. Submit sitemaps.                                                                                                                                                         | New site live on `www`, old URLs redirect.                                                                   |
| **7. Watch & retire WordPress**                    | Weeks 8–12 (Mar)                                   | Search Console 404s, analytics, fix stragglers. Cancel DreamHost after 30 clean days.                                                                                                | DreamHost off; nothing broken.                                                                               |
| **8. Design**                                      | After launch                                       | Redesign on top of the working stack (out of scope here).                                                                                                                            | —                                                                                                            |
| **Later**                                          | —                                                  | Zeffy donate/shop embed, events calendar, registration links.                                                                                                                        | —                                                                                                            |

Launching the plain version first, then redesigning, keeps the risky moves (DNS, email, URLs) separate from the visual work.

---

## 10. Repo layout (proposed)

```
wolfpack-website/
├─ .github/workflows/ci.yml
├─ .github/workflows/rebuild.yml     # fallback manual rebuild button
├─ .github/workflows/backup.yml      # monthly sanity dataset export
├─ astro.config.mjs
├─ wrangler.jsonc              # Cloudflare Workers static assets
├─ public/
│  ├─ _redirects
│  ├─ _headers
│  └─ robots.txt
├─ src/
│  ├─ lib/sanity.ts            # GROQ queries, image URL helper
│  ├─ components/
│  ├─ layouts/Base.astro
│  └─ pages/[...slug].astro, index.astro, 404.astro
├─ studio/                     # Sanity Studio (own package.json)
│  ├─ sanity.config.ts
│  └─ schemaTypes/{page,leader,faq,galleryAlbum,siteSettings}.ts
├─ scripts/export-wp.mjs
├─ scripts/import-to-sanity.mjs
├─ migration/legacy-urls.txt
├─ EDITING.md
├─ README.md
└─ plan.md
```

---

## 11. Open questions

1. **Where is club email hosted today**, and does anyone need a real inbox or just forwarding? (Decides §8b.)
2. Is the club a **501(c)(3)** (or otherwise eligible for Google for Nonprofits)?
3. Who are the first **1–3 non-coder editors**? (On Sanity's free plan they'll all be Administrators.)
4. Is **DNSSEC** on at Squarespace?
5. Does anyone have **Google Search Console** access for the domain today?
6. Do we want any **other subdomains** kept (e.g. `webmail.`, `mail.`) that DreamHost set up?
7. Public or private GitHub repo?
8. Apply for **Sanity's non-profit plan** now, or only if we outgrow the free plan?

---

## 12. Sources (checked Dec 2026)

- Astro 6 release: https://astro.build/blog/astro-6
- Cloudflare acquires Astro: https://blog.cloudflare.com/astro-joins-cloudflare/
- Cloudflare Workers vs Pages: https://developers.cloudflare.com/workers/static-assets/compatibility-matrix
- Workers custom domains: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- Cloudflare free tier summary: https://gautamkhorana.com/blog/cloudflare-pages-pricing-free-tier-2026/
- Change nameservers to Cloudflare: https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/
- Cloudflare DNSSEC: https://developers.cloudflare.com/dns/dnssec/
- Sanity pricing: https://www.sanity.io/pricing
- Sanity webhooks: https://www.sanity.io/docs/content-lake/webhooks
- Cloudflare Workers Builds deploy hooks: https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks
- Sanity + Astro: https://www.sanity.io/docs/astro/configure-sanity-astro · querying: https://www.sanity.io/docs/astro/query-content-astro
- Pages CMS (alternative): https://pagescms.org/
- TinaCMS pricing: https://tina.io/pricing
- CMS comparison for Astro: https://www.bitdoze.com/best-headless-cms-for-astro/
- Google Workspace for Nonprofits: https://support.google.com/nonprofits/answer/2858465
