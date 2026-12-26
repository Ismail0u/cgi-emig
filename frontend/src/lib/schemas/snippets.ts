/** Snippets, site settings, navigation and list envelopes. */
import { z } from "zod";

import { imageSchema } from "./images";

export const listSchema = <T extends z.ZodType>(item: T) =>
  z.object({ meta: z.object({ total_count: z.number().int() }), items: z.array(item) });

export const teamMemberSchema = z.object({
  id: z.number().int(),
  display_name: z.string(),
  role: z.enum(["PRESIDENT", "SG", "SCI_RE", "SCO", "TG", "CC"]),
  role_label: z.string(),
  exercice: z.string().regex(/^\d{4}-\d{4}$/),
  display_order: z.number().int(),
  active: z.boolean().default(true),
  photo: imageSchema,
});

export const partnerSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  relation: z.enum(["CONVENTION", "SUPPORT", "HOST"]),
  website: z.string(),
  description: z.string(),
  logo: imageSchema,
  active: z.boolean().default(true),
  display_order: z.number().int().default(0),
});

export const siteSettingsSchema = z.object({
  club_name: z.string(),
  motto: z.string(),
  email: z.string(),
  phone_primary: z.string(),
  phone_secondary: z.string(),
  postal_box: z.string(),
  street_address: z.string(),
  linkedin_url: z.string().optional().default(""),
  youtube_url: z.string().optional().default(""),
  tiktok_url: z.string().optional().default(""),
  facebook_url: z.string().optional().default(""),
  instagram_url: z.string().optional().default(""),
  current_exercice: z.string(),
  default_og_image: imageSchema,
});

/** Navigation listing: structural pages flagged `show_in_menus`. */
export const navItemSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  meta: z.object({ html_url: z.string().url() }),
});

export type TeamMember = z.infer<typeof teamMemberSchema>;
export type Partner = z.infer<typeof partnerSchema>;
export type SiteSettings = z.infer<typeof siteSettingsSchema>;
