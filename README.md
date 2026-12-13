# Web Starter

Mon socle pour démarrer n'importe quel projet web : authentification, base de données, tests et déploiement automatique sur mon nom de domaine.

| Rôle             | Outil                                   | Pourquoi                                                                                |
| ---------------- | --------------------------------------- | --------------------------------------------------------------------------------------- |
| Framework        | **Next.js 16** (App Router, TypeScript) | Front + back dans le même projet, server actions, rendu rapide                          |
| Style            | **Tailwind CSS 4**                      | Rapide à écrire, thème en 8 variables dans `globals.css`                                |
| Base de données  | **Neon** (PostgreSQL serverless)        | Gratuit, ne se met jamais en pause définitive : se réveille en quelques centaines de ms |
| ORM              | **Drizzle**                             | Schéma en TypeScript, migrations SQL versionnées                                        |
| Authentification | **Better Auth**                         | Email/mot de passe + GitHub, sessions en base, sans service payant                      |
| Hébergement      | **Vercel** (plan Hobby gratuit)         | Fait tourner le serveur Next.js, HTTPS et domaine perso inclus                          |
| CI/CD            | **GitHub Actions**                      | Tests, migrations et déploiement à chaque push                                          |
| Tests            | **Vitest**                              | Tests unitaires rapides                                                                 |

> **Pourquoi pas GitHub Pages ?** Pages n'héberge que des fichiers statiques : impossible d'y faire tourner l'authentification ou une base. Le code vit sur GitHub, la pipeline tourne sur GitHub, et Vercel exécute le site.

---

## Démarrer en local (5 min)

Prérequis : Node 22+, Docker.

```bash
npm install
cp .env.example .env.local
cp .env.example .env            # lu par drizzle-kit
openssl rand -base64 32         # colle le résultat dans BETTER_AUTH_SECRET (les 2 fichiers)

npm run db:up                   # Postgres local dans Docker
npm run db:migrate              # crée les tables
npm run dev                     # http://localhost:3000
```

Crée un compte sur `/inscription`, tu arrives sur le tableau de bord avec ton profil modifiable (l'exemple complet).

### Commandes utiles

| Commande              | Effet                                                 |
| --------------------- | ----------------------------------------------------- |
| `npm run dev`         | Serveur de dev                                        |
| `npm run check`       | Lint + types + tests (comme la CI)                    |
| `npm run db:generate` | Crée une migration après avoir modifié un `schema.ts` |
| `npm run db:migrate`  | Applique les migrations                               |
| `npm run db:studio`   | Interface web pour voir/éditer la base                |
| `npm run format`      | Formate tout le code                                  |

---

## Mise en ligne (une seule fois par projet)

### 1. GitHub

1. Pousse ce dossier dans un nouveau dépôt.
2. Dans **Settings → General**, coche **Template repository** sur ce dépôt-ci : chaque nouveau projet se crée ensuite avec **Use this template**.

### 2. Neon (base de données)

1. Crée un compte sur [neon.com](https://neon.com), puis un projet en région **AWS Europe (Frankfurt)**.
2. Copie la **connection string poolée** (`…-pooler…`) : c'est ta base de production.
3. **Account settings → API keys** : crée une clé (pour les bases de preview).
4. Note l'**ID du projet** (Settings → General).

### 3. Vercel (hébergement)

1. Crée un compte sur [vercel.com](https://vercel.com) avec GitHub, puis **Add New → Project** et importe le dépôt.
2. Dans **Settings → Environment Variables** :

   | Variable             | Production                | Preview                      |
   | -------------------- | ------------------------- | ---------------------------- |
   | `DATABASE_URL`       | URL poolée Neon           | _(injectée par la pipeline)_ |
   | `BETTER_AUTH_SECRET` | `openssl rand -base64 32` | une autre clé                |
   | `BETTER_AUTH_URL`    | `https://ton-domaine.fr`  | _(vide)_                     |

3. **Settings → Deployment Protection → Protection Bypass for Automation** : génère un secret (pour que la pipeline puisse tester les previews).
4. En local : `npx vercel link`, puis ouvre `.vercel/project.json` pour récupérer `orgId` et `projectId`.
5. Crée un token sur [vercel.com/account/tokens](https://vercel.com/account/tokens).

`vercel.json` désactive les déploiements automatiques de Vercel : c'est la pipeline GitHub qui décide quand déployer, après les tests.

### 4. Secrets GitHub

Dans le dépôt : **Settings → Secrets and variables → Actions**.

| Type     | Nom                               | Valeur                   |
| -------- | --------------------------------- | ------------------------ |
| Secret   | `VERCEL_TOKEN`                    | token Vercel             |
| Secret   | `VERCEL_ORG_ID`                   | `orgId`                  |
| Secret   | `VERCEL_PROJECT_ID`               | `projectId`              |
| Secret   | `VERCEL_AUTOMATION_BYPASS_SECRET` | secret de l'étape 3.3    |
| Secret   | `PROD_DATABASE_URL`               | URL Neon de production   |
| Secret   | `NEON_API_KEY`                    | clé API Neon             |
| Variable | `NEON_PROJECT_ID`                 | ID du projet Neon        |
| Variable | `SITE_URL`                        | `https://ton-domaine.fr` |

Conseil : dans **Settings → Environments → production**, ajoute-toi en _required reviewer_ si tu veux valider chaque mise en prod d'un clic.

### 5. Nom de domaine OVH

1. Vercel → projet → **Settings → Domains** → ajoute `ton-domaine.fr` et `www.ton-domaine.fr`.
2. Vercel affiche les enregistrements DNS à créer. Dans OVH : **Web Cloud → Noms de domaine → ton domaine → Zone DNS** :
   - supprime les enregistrements `A` et `CNAME` existants pour `@` et `www` (ceux d'OVH par défaut) ;
   - ajoute le `A` pour `@` et le `CNAME` pour `www` avec **les valeurs exactes données par Vercel**.
3. Attends la propagation (quelques minutes à quelques heures). Le certificat HTTPS est automatique.
4. Si tu actives GitHub OAuth, mets la callback `https://ton-domaine.fr/api/auth/callback/github`.

> Un domaine, plusieurs projets : utilise des sous-domaines (`flechettes.ton-domaine.fr`, `repas.ton-domaine.fr`), un `CNAME` chacun vers Vercel.

---

## Comment marche la pipeline

```
Pull request ─► verify ─► branche Neon "preview/pr-N" ─► migrations ─► deploy preview ─► smoke test ─► lien commenté sur la PR
Push main    ─► verify ─► migrations prod ─► deploy prod ─► smoke test sur /api/health
PR fermée    ─► suppression de la branche Neon
```

`verify` = format, lint, types, tests, migrations sur une base vide, vérif que les migrations sont commitées, build. Si une étape échoue, rien n'est déployé.

Chaque PR a donc **son site et sa base à elle**, copie de la prod : tu peux tester une migration sans risque.

---

## Ajouter une fonctionnalité

Voir [`docs/ajouter-une-fonctionnalite.md`](docs/ajouter-une-fonctionnalite.md). En bref, copie `src/features/profil/`.

```
src/
├─ app/                     # Routes (une page = un dossier)
│  ├─ (auth)/               # connexion, inscription
│  ├─ (app)/                # pages privées : tableau-de-bord…
│  └─ api/                  # auth + health
├─ features/                # ⭐ une fonctionnalité = un dossier
│  ├─ registry.ts           # cartes affichées sur le tableau de bord
│  └─ profil/               # schema · queries · actions · validation · components
├─ components/              # UI partagée
├─ config/site.ts           # nom et description du site
├─ lib/                     # auth, base, session, env
└─ proxy.ts                 # redirige les visiteurs non connectés
```

## Bon à savoir sur le gratuit

- **Neon Free** : 100 projets, 1 Go de stockage par projet. La base s'endort après 5 min sans requête et se réveille toute seule à la suivante (première requête un peu plus lente). Rien n'est jamais supprimé pour inactivité.
- **Vercel Hobby** : gratuit pour un usage **personnel, non commercial**. Pour un projet qui rapporte de l'argent, passe en Pro ou déménage (le code est portable : c'est du Next.js standard).
- **Domotique** : un site sur Vercel ne voit pas ton réseau local. Pour piloter Home Assistant, expose son API de façon sécurisée (Nabu Casa ou Cloudflare Tunnel) et appelle-la depuis une server action avec un token stocké en variable d'environnement.
