# Roadmap réelle du projet CGI EMIG

## M1 — Fondations CMS

- Django, Wagtail, PostgreSQL, Docker Compose.
- Arborescence CMS, rôles, workflow d'approbation.
- API publique en lecture seule.
- État : terminé et vérifié par le code et les tests.

## M2 — Contact et contenus protégés

- Formulaire Next.js avec secret interne, honeypot, validation et limite de débit.
- Stockage des messages dans Wagtail.
- Collections privées pour les documents.
- État : terminé ; la livraison SMTP reste à configurer dans chaque environnement.

## M3 — SEO, navigation et revalidation

- Sitemap, robots, JSON-LD, redirections Wagtail et aperçus signés.
- Navigation publiée uniquement.
- Webhook de revalidation.
- État : terminé.

## M4 — Hero et expérience responsive

- Hero split-screen avec illustration temporaire.
- Comportements 1440, 1280, 768 et 390 px.
- Consentement et texte alternatif dans Wagtail pour l'image du CMS.
- État : terminé sur le code et les mesures navigateur locales.

## M5 — Présentation de contenu

- Événements, projets, actualités et partenaires.
- Commande locale `seed_demo_data`.
- Contenus marqués `[DÉMO]`, sans indexation et supprimables séparément.
- État : terminé pour le chargement reproductible ; les contenus réels restent à publier par le Bureau.

## M6 — Production et exploitation

- Variables SMTP, Redis et stockage S3/R2 configurables.
- Guide de déploiement Vercel / Render / Neon / Cloudflare R2.
- Sauvegardes, monitoring et procédure de restauration.
- État : préparation terminée ; aucun déploiement externe n'est effectué sans autorisation.
