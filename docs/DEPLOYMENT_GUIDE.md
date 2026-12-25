# Guide de déploiement CGI EMIG

## Architecture recommandée

- Frontend : Next.js sur Vercel.
- Backend : Django/Wagtail/Gunicorn sur Render.
- Base PostgreSQL : Neon.
- Médias : Cloudflare R2 compatible S3.
- Cache de débit : Redis géré (Upstash ou équivalent), facultatif mais recommandé.

Cette combinaison conserve Django/Wagtail, évite le stockage local éphémère de Render et sépare
calcul, données et médias. Neon convient à PostgreSQL avec sauvegardes gérées ; Supabase est une
alternative si ses services supplémentaires sont utiles, mais il n'est pas nécessaire pour ce
projet. Firebase n'est pas retenu comme base principale : il n'améliore pas l'intégration du
modèle Django/Wagtail existant.

## 1. Comptes à créer

Créer les comptes de votre organisation sur Vercel, Render, Neon/Cloudflare R2. Activer MFA,
désigner au moins deux responsables et limiter les jetons API.

## 2. Base PostgreSQL Neon

1. Créer un projet PostgreSQL.
2. Copier la chaîne interne/serveur fournie par Neon.
3. Ajouter les composants comme variables Render séparées :
   `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`.
4. Exiger TLS côté fournisseur.
5. Configurer une sauvegarde automatique Neon et tester une restauration sur une base temporaire.

## 3. Cloudflare R2

1. Créer un bucket privé pour les médias.
2. Créer des identifiants API avec accès limité au bucket.
3. Dans Render, définir `AWS_S3_ENABLED=true`.
4. Renseigner `AWS_STORAGE_BUCKET_NAME`, `AWS_S3_REGION_NAME=auto`,
   `AWS_S3_ENDPOINT_URL`, `AWS_ACCESS_KEY_ID` et `AWS_SECRET_ACCESS_KEY`.
5. Configurer un domaine public distinct uniquement si les médias doivent être servis directement.
   Dans le cas contraire, servir `/media/*` via Django avec des règles Caddy ou Render adaptées.

## 4. Backend Render

Créer un Web Service depuis le dépôt, avec le répertoire racine `backend`.

- Runtime : Python.
- Build : `pip install -r requirements.txt && python manage.py collectstatic --noinput`.
- Start : `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 30`.
- Health check : `/api/v2/pages/?limit=1`.

Après le premier déploiement :

```sh
python manage.py migrate --noinput
python manage.py bootstrap_site
python manage.py seed_content
python manage.py createsuperuser
python manage.py setup_roles
```

Ne chargez pas `seed_demo_data --publish` en production. Utilisez-le uniquement en développement
ou préproduction, puis désactivez-le avec `python manage.py seed_demo_data --unseed`.

## 5. Frontend Vercel

Créer un projet depuis `frontend`, avec Node 22.

Variables obligatoires :

- `CMS_API_URL=https://cms.example.org/api/v2`
- `SITE_URL=https://www.example.org`
- `CMS_ORIGIN=https://cms.example.org`
- `REVALIDATE_SECRET` identique à celui du backend
- `CONTACT_INTERNAL_SECRET` identique à celui du backend

L'URL CMS publique ne doit pas exposer l'API `/api/v2`; utilisez plutôt une adresse privée ou un
proxy interne. Pour Vercel vers Render, `CMS_API_URL` peut être une URL HTTPS du service, mais il
doit rester bloqué par un reverse proxy ou des règles réseau face au public.

## 6. Variables backend

| Variable | Rôle | Service | Exemple non sensible | Obligatoire |
|---|---|---|---|---|
| `DJANGO_SECRET_KEY` | Signature Django | Render | chaîne aléatoire 50 caractères | Oui |
| `DJANGO_DEBUG` | Mode debug | Render | `false` | Oui |
| `DJANGO_ALLOWED_HOSTS` | Hôtes autorisés | Render | `cms.example.org,backend` | Oui |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Origines admin | Render | `https://cms.example.org` | Oui |
| `WAGTAILADMIN_BASE_URL` | URL publique CMS | Render | `https://cms.example.org` | Oui |
| `FRONTEND_URL` | URL du frontend pour preview | Render | `https://www.example.org` | Oui |
| `REVALIDATE_SECRET` | Signature webhook | Render/Vercel | chaîne aléatoire | Oui |
| `CONTACT_INTERNAL_SECRET` | Secret du formulaire | Render/Vercel | chaîne aléatoire | Oui |
| `POSTGRES_HOST` | Hôte PostgreSQL | Render | `ep-example.neon.tech` | Oui |
| `POSTGRES_PORT` | Port PostgreSQL | Render | `5432` | Oui |
| `POSTGRES_DB` | Base | Render | `cgi_emig` | Oui |
| `POSTGRES_USER` | Utilisateur | Render | `cgi_app` | Oui |
| `POSTGRES_PASSWORD` | Mot de passe DB | Render | secret | Oui |
| `AWS_S3_ENABLED` | Active le stockage objet | Render | `true` | Recommandé |
| `AWS_STORAGE_BUCKET_NAME` | Bucket médias | Render | `cgi-emig-media` | Si S3 |
| `AWS_S3_REGION_NAME` | Région | Render | `auto` | Si S3 |
| `AWS_S3_ENDPOINT_URL` | Endpoint S3/R2 | Render | URL fournisseur | Si S3 |
| `AWS_ACCESS_KEY_ID` | Identifiant stockage | Render | secret | Si S3 |
| `AWS_SECRET_ACCESS_KEY` | Secret stockage | Render | secret | Si S3 |
| `REDIS_URL` | Cache partagé | Render | `rediss://cache.example` | Recommandé |
| `DJANGO_EMAIL_BACKEND` | Backend email | Render | `django.core.mail.backends.smtp.EmailBackend` | Pour notifications |
| `SMTP_HOST` | Serveur SMTP | Render | `smtp.example.org` | Si SMTP |
| `SMTP_PORT` | Port SMTP | Render | `587` | Si SMTP |
| `SMTP_USER` | Utilisateur SMTP | Render | `mailer@example.org` | Si SMTP |
| `SMTP_PASSWORD` | Mot de passe SMTP | Render | secret | Si SMTP |
| `SMTP_USE_TLS` | TLS SMTP | Render | `true` | Si SMTP |
| `DEFAULT_FROM_EMAIL` | Expéditeur | Render | `CGI EMIG <noreply@example.org>` | Si SMTP |

## 7. HTTPS, domaines, cookies et sécurité

- Activer TLS sur Vercel et Render.
- Configurer `DJANGO_ALLOWED_HOSTS` avec l'hôte CMS exact.
- Configurer `DJANGO_CSRF_TRUSTED_ORIGINS=https://cms.example.org`.
- En production, conserver `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE` et
  `SECURE_PROXY_SSL_HEADER`.
- Fixer `DJANGO_HSTS_SECONDS` à une valeur progressive après validation.
- Ne jamais exposer `CONTACT_INTERNAL_SECRET` ou `REVALIDATE_SECRET` au navigateur.
- Bloquer l'accès public aux routes `/api/`, `/internal/` et `/media/documents/` avec les règles
  du reverse proxy.

## 8. Administrateur Wagtail

Créer le premier administrateur avec `createsuperuser`. Ensuite créer ou affecter les comptes
Éditeur/Contributeur avec `setup_roles`. Ne publiez aucune donnée réelle sans validation du Bureau.

## 9. Tests après déploiement

Tester `/`, `/le-club`, `/cellule-innovation`, `/lerm-azimut-cgi`, `/evenements`,
`/projets`, `/actualites`, `/partenaires`, `/ressources`, `/contact` et les réponses 404/redirect.

Vérifier :

- santé PostgreSQL ;
- migrations appliquées ;
- fichiers statiques ;
- téléchargement de document public autorisé ;
- blocage d'un document privé ;
- création de message de contact ;
- notification SMTP ;
- publication Wagtail et revalidation Next.js ;
- aperçus Draft ;
- sitemap et robots ;
- cookies Secure ;
- médias et documents après redéploiement Render.

## 10. Sauvegardes et restauration

- Sauvegarder PostgreSQL quotidiennement avec rétention fournisseur.
- Sauvegarder les médias R2 avec versioning et rétention selon la politique du club.
- Tester la restauration avant mise en production, puis trimestriellement.
- Conserver les exports hors Render/Neon dans un stockage chiffré contrôlé.

Pour restaurer PostgreSQL : provisionner une nouvelle base vide, importer le dump ou lancer une
restauration Neon, appliquer les migrations restantes si nécessaire, puis tester les routes avant
de basculer les domaines.

## Déployer une nouvelle version

1. Tester les changements sur une branche et prévisualiser Vercel.
2. Exécuter lint, typecheck, tests frontend et backend.
3. Exécuter `makemigrations --check --dry-run`.
4. Déployer le backend d'abord ; le démarrage applique les migrations.
5. Vérifier que les routes API répondent.
6. Déployer le frontend Vercel.
7. Publier ou dépublier les pages Wagtail.
8. Vérifier les routes publiques, les redirections, l'administration et les médias.
9. Surveiller les logs Render/Vercel les 30 premières minutes.

Ne faites jamais `docker compose down -v`, ne supprimez aucun volume PostgreSQL/médias et ne
réinitialisez jamais la base. Aucun déploiement externe n'est couvert par ce guide sans votre
autorisation explicite.
