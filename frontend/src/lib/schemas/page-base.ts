import { z } from "zod";

import { imageSchema } from "./images";

/** Fields shared by every page type. */
export const metaSchema = z.object({
  type: z.string(),
  slug: z.string(),
  seo_title: z.string(),
  search_description: z.string(),
  first_published_at: z.string().nullable(),
});

export const pageBase = {
  id: z.number().int(),
  meta: metaSchema,
  title: z.string(),
  html_path: z.string(),
  noindex: z.boolean(),
  og_image: imageSchema,
};

export const withIntro = { ...pageBase, intro: z.string() };
