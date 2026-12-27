/** French UI labels for API enums. Records are exhaustive: a new enum value breaks the build. */
import type { z } from "zod";
import type {
  eventStatusSchema,
  eventTypeSchema,
  newsCategorySchema,
  projectDomainSchema,
  projectStatusSchema,
  resourceCategorySchema,
} from "./schemas";

type Label<T extends z.ZodEnum> = Record<z.infer<T>, string>;

export const eventStatusLabel: Label<typeof eventStatusSchema> = {
  PROPOSED: "Date souhaitée, à confirmer",
  CONFIRMED: "Confirmé",
  DONE: "Réalisé",
  CANCELLED: "Annulé",
  POSTPONED: "Reporté",
};

export const eventTypeLabel: Label<typeof eventTypeSchema> = {
  VISIT: "Visite technique",
  TRAINING: "Formation",
  CONFERENCE: "Conférence",
  CALL: "Appel à projets",
  CHALLENGE: "Challenge",
  OTHER: "Rendez-vous",
};

export const newsCategoryLabel: Label<typeof newsCategorySchema> = {
  CLUB: "Vie du club",
  ACTIVITY: "Activités",
  PARTNERSHIP: "Partenariats",
  INNOVATION: "Innovation",
};

export const projectStatusLabel: Label<typeof projectStatusSchema> = {
  IDEA: "Idée",
  SELECTED: "Sélectionné",
  IN_PROGRESS: "En cours",
  PROTOTYPE: "Prototype",
  DONE: "Terminé",
};

export const projectDomainLabel: Label<typeof projectDomainSchema> = {
  INDUSTRIAL: "Génie industriel",
  ELECTROMECH: "Électromécanique et maintenance",
  RENEWABLE: "Énergies renouvelables",
  AUTOMATION: "Automatisation et robotique",
  DIGITAL: "Numérique",
  OTHER: "Autre",
};

export const resourceCategoryLabel: Label<typeof resourceCategorySchema> = {
  GOVERNANCE: "Gouvernance",
  FORMS: "Formulaires",
  PRESENTATION: "Présentation",
  COMMUNICATION: "Communication",
};

export const partnerRelationLabel = {
  CONVENTION: "Partenaires",
  SUPPORT: "Soutiens",
  HOST: "Structures ayant accueilli le club",
} as const;
