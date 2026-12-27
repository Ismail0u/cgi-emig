export function cmsApiUrl(): string {
  return (process.env.CMS_API_URL ?? "http://localhost:8000/api/v2").replace(/\/+$/, "");
}

/** Public origin of the website (canonical URLs, social cards). */
export function siteUrl(): string {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}
