/** Activity pages: events, news and projects (with their index pages). */
import { z } from "zod";

import { bodySchema } from "./blocks";
import { responsiveImageSchema } from "./images";
import { pageBase, withIntro } from "./page-base";

export const eventIndexPageSchema = z.object(withIntro);
export const newsIndexPageSchema = z.object(withIntro);
export const projectIndexPageSchema = z.object(withIntro);

export const eventStatusSchema = z.enum([
  "PROPOSED",
  "CONFIRMED",
  "DONE",
  "CANCELLED",
  "POSTPONED",
]);
export const eventTypeSchema = z.enum([
  "VISIT",
  "TRAINING",
  "CONFERENCE",
  "CALL",
  "CHALLENGE",
  "OTHER",
]);

export const eventPageSchema = z.object({
  ...pageBase,
  event_type: eventTypeSchema,
  status: eventStatusSchema,
  start_datetime: z.iso.datetime({ offset: true }),
  end_datetime: z.iso.datetime({ offset: true }).nullable(),
  date_is_confirmed: z.boolean(),
  has_time: z.boolean(),
  location: z.string(),
  capacity: z.number().int().nullable(),
  registration_url: z.union([z.literal(""), z.url()]),
  summary: z.string(),
  host_partner_public: z.object({ id: z.number().int(), name: z.string() }).nullable(),
  cover_image: responsiveImageSchema.optional().default(null),
  cover_alt: z.string().optional().default(""),
  cover_decorative: z.boolean().optional().default(false),
  body: bodySchema,
});

export const newsCategorySchema = z.enum(["CLUB", "ACTIVITY", "PARTNERSHIP", "INNOVATION"]);
export const newsPageSchema = z.object({
  ...pageBase,
  date: z.iso.date(),
  category: newsCategorySchema,
  summary: z.string(),
  featured: z.boolean(),
  cover_image: responsiveImageSchema,
  cover_alt: z.string(),
  cover_decorative: z.boolean(),
  related_event_public: z.object({ title: z.string(), html_path: z.string() }).nullable(),
  body: bodySchema,
});

export const projectStatusSchema = z.enum(["IDEA", "SELECTED", "IN_PROGRESS", "PROTOTYPE", "DONE"]);
export const projectDomainSchema = z.enum([
  "INDUSTRIAL",
  "ELECTROMECH",
  "RENEWABLE",
  "AUTOMATION",
  "DIGITAL",
  "OTHER",
]);
export const projectPageSchema = z.object({
  ...pageBase,
  summary: z.string(),
  problem: z.string(),
  objectives: z.string(),
  technologies: z.string(),
  results: z.string(),
  status: projectStatusSchema,
  domain: projectDomainSchema,
  call_edition: z.string(),
  team_public: z.string(),
  cover_image: responsiveImageSchema,
  cover_alt: z.string(),
  cover_decorative: z.boolean(),
  body: bodySchema,
});
