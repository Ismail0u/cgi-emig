/**
 * Cache tag contract, mirrored by the backend (apps/core/revalidation.py):
 *   path:<html path>  index:<app.Model>  nav  settings  snippet:team  snippet:partner
 */
import type { PageType } from "./schemas";

export const tags = {
  path: (htmlPath: string) => `path:${htmlPath.replace(/^\/+|\/+$/g, "")}`,
  index: (type: PageType) => `index:${type}`,
  nav: "nav",
  settings: "settings",
  team: "snippet:team",
  partners: "snippet:partner",
} as const;

/** Tags accepted by the revalidation endpoint (rejects anything unexpected). */
export const TAG_PATTERN = /^[A-Za-z0-9:_./-]{1,200}$/;
