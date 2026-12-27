/**
 * Zod schemas for the Wagtail public API. Types are derived from the schemas (never written by
 * hand), and every response is parsed before use: the backend is the source of truth, and a
 * contract change must fail loudly here instead of corrupting a page.
 *
 * Single public entry point: consumers import from "@/lib/schemas".
 */
import { z } from "zod";

import {
  aboutPageSchema,
  bureauPageSchema,
  commissionIndexPageSchema,
  commissionPageSchema,
  contactPageSchema,
  homePageSchema,
  initiativePageSchema,
  legalPageSchema,
  partnersPageSchema,
  resourcesPageSchema,
} from "./pages-club";
import {
  eventIndexPageSchema,
  eventPageSchema,
  newsIndexPageSchema,
  newsPageSchema,
  projectIndexPageSchema,
  projectPageSchema,
} from "./pages-activity";

export * from "./blocks";
export * from "./contact";
export * from "./images";
export * from "./pages-activity";
export * from "./pages-club";
export * from "./snippets";

/** Every page type the frontend knows, keyed by Wagtail's `meta.type`. */
export const pageSchemas = {
  "pages.HomePage": homePageSchema,
  "pages.AboutPage": aboutPageSchema,
  "pages.BureauPage": bureauPageSchema,
  "pages.CommissionIndexPage": commissionIndexPageSchema,
  "pages.CommissionPage": commissionPageSchema,
  "pages.InitiativePage": initiativePageSchema,
  "pages.EventIndexPage": eventIndexPageSchema,
  "pages.EventPage": eventPageSchema,
  "pages.NewsIndexPage": newsIndexPageSchema,
  "pages.NewsPage": newsPageSchema,
  "pages.ProjectIndexPage": projectIndexPageSchema,
  "pages.ProjectPage": projectPageSchema,
  "pages.PartnersPage": partnersPageSchema,
  "pages.ResourcesPage": resourcesPageSchema,
  "pages.ContactPage": contactPageSchema,
  "pages.LegalPage": legalPageSchema,
} as const;

export type PageType = keyof typeof pageSchemas;
export type PageOf<T extends PageType> = z.infer<(typeof pageSchemas)[T]>;
export type AnyPage = { [K in PageType]: PageOf<K> }[PageType];

export type HomePage = PageOf<"pages.HomePage">;
export type CommissionPage = PageOf<"pages.CommissionPage">;
export type InitiativePage = PageOf<"pages.InitiativePage">;
export type EventPage = PageOf<"pages.EventPage">;
export type NewsPage = PageOf<"pages.NewsPage">;
export type ProjectPage = PageOf<"pages.ProjectPage">;
