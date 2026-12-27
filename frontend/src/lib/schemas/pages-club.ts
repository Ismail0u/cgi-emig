/** Club-level pages: home, about, bureau, commissions, initiatives, resources, contact, legal. */
import { z } from "zod";

import { bodySchema, initiativeBodySchema } from "./blocks";
import { responsiveImageSchema } from "./images";
import { pageBase, withIntro } from "./page-base";

export const homePageSchema = z.object({
  ...pageBase,
  tagline: z.string(),
  intro: z.string(),
  hero_image: responsiveImageSchema,
  hero_image_alt: z.string(),
});
export const aboutPageSchema = z.object({ ...pageBase, body: bodySchema });
export const bureauPageSchema = z.object(withIntro);
export const commissionIndexPageSchema = z.object(withIntro);
export const partnersPageSchema = z.object(withIntro);
export const contactPageSchema = z.object(withIntro);
export const legalPageSchema = z.object({
  ...pageBase,
  body: bodySchema,
  last_updated: z.string().nullable(),
});

export const commissionPageSchema = z.object({
  ...pageBase,
  acronym: z.enum(["CIM", "CO", "CG"]),
  full_name: z.string(),
  attached_to: z.string(),
  mission: z.string(),
});

export const initiativePageSchema = z.object({
  ...pageBase,
  key: z.enum(["CI_CGI", "LERM"]),
  official_name: z.string(),
  tagline: z.string(),
  mission: z.string(),
  body: initiativeBodySchema,
});

export const resourceCategorySchema = z.enum([
  "GOVERNANCE",
  "FORMS",
  "PRESENTATION",
  "COMMUNICATION",
]);
export const resourcesPageSchema = z.object({
  ...pageBase,
  intro: z.string(),
  items_public: z.array(
    z.object({
      title: z.string(),
      category: resourceCategorySchema,
      version: z.string(),
      published_date: z.string().nullable(),
      url: z.string().url(),
    }),
  ),
});
