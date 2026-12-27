/**
 * Navigation is declared here but only shows pages that are LIVE in the CMS, so the site never
 * links to an empty or draft section (the reduced V1 emerges from the content itself).
 */
export interface NavEntry {
  label: string;
  path: string;
}

export const MAIN_NAV: NavEntry[] = [
  { label: "Le Club", path: "le-club" },
  { label: "CI-CGI", path: "cellule-innovation" },
  { label: "LERM AZIMUT-CGI", path: "lerm-azimut-cgi" },
  { label: "Actualités", path: "actualites" },
  { label: "Événements", path: "evenements" },
  { label: "Projets", path: "projets" },
  { label: "Ressources", path: "ressources" },
];

export const CONTACT_PATH = "contact";

export const FOOTER_NAV: NavEntry[] = [
  { label: "Bureau exécutif", path: "le-club/bureau" },
  { label: "Commissions", path: "le-club/commissions" },
  { label: "Partenaires", path: "partenaires" },
  { label: "Mentions légales", path: "mentions-legales" },
];

export function visible(entries: NavEntry[], live: ReadonlySet<string>): NavEntry[] {
  return entries.filter((entry) => live.has(entry.path));
}
