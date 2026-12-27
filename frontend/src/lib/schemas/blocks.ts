import { z } from "zod";

import { responsiveImageSchema } from "./images";

/** StreamField blocks: the body of editorial pages. */
const stepsBlock = z.object({
  type: z.literal("steps"),
  id: z.string().optional(),
  value: z.object({
    title: z.string(),
    steps: z.array(z.object({ title: z.string(), description: z.string() })),
  }),
});
const pillarsBlock = z.object({
  type: z.literal("pillars"),
  id: z.string().optional(),
  value: z.object({
    title: z.string(),
    pillars: z.array(z.object({ title: z.string(), description: z.string() })),
  }),
});

const baseBlocks = [
  z.object({ type: z.literal("heading"), id: z.string().optional(), value: z.string() }),
  z.object({ type: z.literal("paragraph"), id: z.string().optional(), value: z.string() }),
  z.object({
    type: z.literal("image"),
    id: z.string().optional(),
    value: z.object({
      image: responsiveImageSchema,
      alt_text: z.string(),
      decorative: z.boolean(),
      caption: z.string(),
    }),
  }),
  z.object({
    type: z.literal("callout"),
    id: z.string().optional(),
    value: z.object({ title: z.string(), text: z.string() }),
  }),
] as const;

export const bodySchema = z.array(z.discriminatedUnion("type", [...baseBlocks]));
export const initiativeBodySchema = z.array(
  z.discriminatedUnion("type", [...baseBlocks, stepsBlock, pillarsBlock]),
);
export type BodyBlock = z.infer<typeof bodySchema>[number];
export type InitiativeBlock = z.infer<typeof initiativeBodySchema>[number];
