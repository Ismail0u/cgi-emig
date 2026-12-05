import { z } from "zod";

/** Single rendition (logos, photos, social image). */
export const imageSchema = z
  .object({
    url: z.string(),
    full_url: z.string().optional(),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    alt: z.string().optional(),
  })
  .nullable();

/** Three WebP renditions (480, 960, 1440 px) with absolute URLs. */
export const responsiveImageSchema = z
  .object({
    src: z.string().url(),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    srcset: z.array(z.object({ url: z.string().url(), width: z.number().int().positive() })),
  })
  .nullable();

export type ResponsiveImage = NonNullable<z.infer<typeof responsiveImageSchema>>;
