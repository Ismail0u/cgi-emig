/**
 * Typed, validated client for the Wagtail public API (read-only, server-side only).
 *
 * Caching: each call carries cache tags (see tags.ts) so the signed webhook can invalidate exactly
 * what changed; `revalidate` is the safety-net TTL of ADR-0003.
 */
import { z } from "zod";
import { cmsApiUrl } from "./env";
import {
  listSchema,
  navItemSchema,
  pageSchemas,
  partnerSchema,
  siteSettingsSchema,
  teamMemberSchema,
  type AnyPage,
  type PageOf,
  type PageType,
} from "./schemas";
import { tags } from "./tags";

export const DEFAULT_REVALIDATE_SECONDS = 300;
const TIMEOUT_MS = 8000;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly url: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class ApiContractError extends ApiError {
  constructor(
    url: string,
    readonly issues: z.core.$ZodIssue[],
  ) {
    super(`API response does not match the expected contract: ${url}`, null, url);
    this.name = "ApiContractError";
  }
}

interface FetchOptions {
  tags: string[];
  revalidate?: number;
  noStore?: boolean;
}

async function fetchJson(path: string, opts: FetchOptions): Promise<unknown> {
  const url = `${cmsApiUrl()}${path}`;
  let response: Response | undefined;
  let target = url;
  for (let redirectCount = 0; redirectCount <= 5; redirectCount += 1) {
    try {
      response = await fetch(target, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        redirect: "manual",
        ...(opts.noStore
          ? { cache: "no-store" as const }
          : { next: { tags: opts.tags, revalidate: opts.revalidate ?? DEFAULT_REVALIDATE_SECONDS } }),
      });
    } catch (cause) {
      throw new ApiError(`CMS unreachable: ${String(cause)}`, null, target);
    }
    if (![301, 302, 303, 307, 308].includes(response.status)) break;
    const location = response.headers.get("location");
    if (!location) break;
    if (redirectCount === 5) break;
    const cmsApi = new URL(cmsApiUrl());
    const redirected = new URL(location, cmsApi);
    target = new URL(`${redirected.pathname}${redirected.search}`, cmsApi).href;
  }
  if (!response) throw new ApiError("CMS answered without a response", null, url);
  if (!response.ok) throw new ApiError(`CMS answered ${response.status}`, response.status, url);
  return response.json();
}

function parse<T extends z.ZodType>(schema: T, data: unknown, path: string): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) throw new ApiContractError(path, result.error.issues);
  return result.data;
}

function parsePage(data: unknown, path: string): AnyPage {
  const head = z.object({ meta: z.object({ type: z.string() }) }).safeParse(data);
  if (!head.success) throw new ApiContractError(path, head.error.issues);
  const schema = pageSchemas[head.data.meta.type as PageType];
  if (!schema) throw new ApiError(`Unknown page type ${head.data.meta.type}`, null, path);
  return parse(schema, data, path) as AnyPage;
}

// ------------------------------------------------------------------ settings and snippets
export async function getSiteSettings() {
  const path = "/site-settings/";
  return parse(siteSettingsSchema, await fetchJson(path, { tags: [tags.settings] }), path);
}

export async function getTeamMembers(exercice: string) {
  const path = `/team-members/?exercice=${encodeURIComponent(exercice)}`;
  const data = await fetchJson(path, { tags: [tags.team] });
  return parse(listSchema(teamMemberSchema), data, path).items;
}

export async function getPartners() {
  const path = "/partners/";
  const data = await fetchJson(path, { tags: [tags.partners] });
  return parse(listSchema(partnerSchema), data, path).items;
}

// ------------------------------------------------------------------ pages
/** Resolve a public path such as `le-club/commissions/cim` to a validated page. */
export async function getPageByPath(htmlPath: string): Promise<AnyPage> {
  const clean = htmlPath.replace(/^\/+|\/+$/g, "");
  const path = `/pages/find/?html_path=${encodeURIComponent(clean)}`;
  return parsePage(await fetchJson(path, { tags: [tags.path(clean)] }), path);
}

export async function getPages<T extends PageType>(
  type: T,
  params: Record<string, string> = {},
): Promise<PageOf<T>[]> {
  const query = new URLSearchParams({ type, fields: "*", limit: "50", ...params });
  const path = `/pages/?${query.toString()}`;
  const data = await fetchJson(path, { tags: [tags.index(type)] });
  const { items } = parse(listSchema(pageSchemas[type]), data, path);
  return items as PageOf<T>[];
}

const SITEMAP_PAGE_TYPES: readonly PageType[] = [
  "pages.HomePage",
  "pages.AboutPage",
  "pages.BureauPage",
  "pages.CommissionIndexPage",
  "pages.CommissionPage",
  "pages.InitiativePage",
  "pages.EventIndexPage",
  "pages.EventPage",
  "pages.NewsIndexPage",
  "pages.NewsPage",
  "pages.ProjectIndexPage",
  "pages.ProjectPage",
  "pages.PartnersPage",
  "pages.ResourcesPage",
  "pages.ContactPage",
  "pages.LegalPage",
];

/** Published CMS pages, with noindex pages removed for the search sitemap. */
export async function getSitemapPages(): Promise<AnyPage[]> {
  const lists = await Promise.all(
    SITEMAP_PAGE_TYPES.map((type) => getPages(type, { limit: "50" })),
  );
  return lists.flat().filter((page) => !page.noindex);
}

/** First (and only) page of a singleton type such as the home page. */
export async function getSingleton<T extends PageType>(type: T): Promise<PageOf<T> | null> {
  return (await getPages(type, { limit: "1" }))[0] ?? null;
}

/** Public paths of the structural pages that are live (drives the navigation). */
export async function getNavigationPaths(): Promise<Map<string, string>> {
  const path = "/pages/?show_in_menus=true&limit=50";
  const data = await fetchJson(path, { tags: [tags.nav] });
  const items = parse(listSchema(navItemSchema), data, path).items;
  return new Map(
    items.map((item) => [new URL(item.meta.html_url).pathname.replace(/^\/+|\/+$/g, ""), item.title]),
  );
}

/** Unsaved draft behind a signed, short-lived preview token (never cached). */
export async function getPreviewPage(contentType: string, token: string): Promise<AnyPage> {
  const query = new URLSearchParams({ content_type: contentType, token });
  const path = `/page-preview/?${query.toString()}`;
  return parsePage(await fetchJson(path, { tags: [], noStore: true }), path);
}
