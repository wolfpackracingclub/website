import { sanityClient } from "./client";
import { SITE_SETTINGS_QUERY } from "./queries";
import type { SITE_SETTINGS_QUERY_RESULT } from "./types";

type SiteSettings = NonNullable<SITE_SETTINGS_QUERY_RESULT>;

let cached: Promise<SiteSettings> | undefined;

async function fetchSiteSettings(): Promise<SiteSettings> {
  const settings = await sanityClient.fetch(SITE_SETTINGS_QUERY);
  if (!settings) throw new Error("Site settings are not published in Sanity.");
  return settings;
}

// Logo, nav and (later) footer, banner and season. A build fetches them once and
// every page shares the result; `npm run dev` fetches fresh so edits show up.
export function getSiteSettings(): Promise<SiteSettings> {
  if (import.meta.env.DEV) return fetchSiteSettings();
  cached ??= fetchSiteSettings();
  return cached;
}
