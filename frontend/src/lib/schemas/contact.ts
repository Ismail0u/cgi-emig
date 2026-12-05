import { z } from "zod";

export const contactCategorySchema = z.enum([
  "STUDENT",
  "COMPANY",
  "PARTNERSHIP",
  "PRESS",
  "OTHER",
]);

export const contactFormSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  category: contactCategorySchema,
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(200).default(""),
});

export type ContactForm = z.infer<typeof contactFormSchema>;
