# atelier vds fléchettes

Le compteur de points pour la cible en liège de la maison. On choisit les joueurs et le mode, puis on touche la cible sur le téléphone à chaque fléchette : l'app calcule les scores, propose les finishs et garde l'historique des parties.

**En ligne :** https://flechettes.ateliervds.fr

## Ce que fait l'app

- **Nouvelle partie** : 1 à 8 joueurs (noms repris de la partie précédente), ordre au hasard, mode **301 / 401 / 501 / 701** ou score libre, option **finir sur un double**.
- **Saisie sur la cible** : on touche la zone où la fléchette est tombée. Les anneaux double et triple sont élargis pour viser facilement au doigt. Boutons **Raté** et **Annuler** (retire la dernière fléchette, même après une victoire).
- **Règles x01** :
  - une volée = 3 fléchettes, puis joueur suivant ;
  - si on dépasse son score, la volée est annulée ;
  - en mode double : la dernière fléchette doit être un double (le bull compte), et on ne peut pas rester à 1.
- **Classement complet** : quand un joueur finit, on peut s'arrêter ou **continuer pour la 2ᵉ place**, puis la 3ᵉ… Le dernier joueur en jeu prend la dernière place.
- **Aide au finish** : à 170 points ou moins, l'app propose un chemin (ex. 170 → T20 · T20 · Bull).
- **Historique** : chaque fléchette est enregistrée tout de suite. Une partie en cours se reprend plus tard ; les parties finies affichent les médailles.
- **Installable sur iPhone** : Safari → Partager → **Sur l'écran d'accueil**. L'app s'ouvre alors en plein écran avec son icône.

Il faut un compte (email + mot de passe) : chacun ne voit que ses propres parties. La session dure un an.

## Démarrer en local

Prérequis : Node 22+ et Docker.

```bash
npm install
cp .env.example .env.local
cp .env.example .env            # lu par drizzle-kit
openssl rand -base64 32         # colle le résultat dans BETTER_AUTH_SECRET (dans les 2 fichiers)

npm run db:up                   # Postgres local dans Docker
npm run db:migrate              # crée les tables
npm run dev                     # http://localhost:3000
```

Crée un compte sur `/inscription` : tu arrives directement sur les parties.

> Pour tester sur ton téléphone en local : `npm run dev -- -H 0.0.0.0`, puis ouvre `http://<ip-de-ton-mac>:3000` (même Wi-Fi).

### Commandes utiles

| Commande              | Effet                                                   |
| --------------------- | ------------------------------------------------------- |
| `npm run dev`         | Serveur de développement                                |
| `npm run check`       | Lint + types + tests                                    |
| `npm run format`      | Formate tout le code (la CI refuse un code mal formaté) |
| `npm run db:generate` | Crée une migration après avoir modifié un `schema.ts`   |
| `npm run db:migrate`  | Applique les migrations                                 |
| `npm run db:studio`   | Interface web pour voir et modifier la base             |

Avant chaque push : `npm run format && npm run check`.

## Comment c'est construit

| Rôle             | Outil                                   |
| ---------------- | --------------------------------------- |
| Framework        | **Next.js 16** (App Router, TypeScript) |
| Style            | **Tailwind CSS 4**                      |
| Base de données  | **Neon** (PostgreSQL) + **Drizzle**     |
| Authentification | **Better Auth** (email / mot de passe)  |
| Hébergement      | **Vercel**                              |
| CI/CD            | **GitHub Actions**                      |
| Tests            | **Vitest**                              |

```
src/
├─ app/
│  ├─ (auth)/                 # connexion, inscription
│  ├─ (app)/
│  │  ├─ flechettes/          # nouvelle partie + historique, et partie/[id] : l'écran de jeu
│  │  └─ tableau-de-bord/     # profil
│  ├─ api/                    # auth + /api/health
│  ├─ manifest.ts             # app installable
│  └─ robots.ts, sitemap.ts   # SEO
├─ features/
│  ├─ flechettes/
│  │  ├─ engine.ts            # ⭐ règles du jeu, classement, suggestions de finish
│  │  ├─ schema.ts            # table dart_game
│  │  ├─ actions.ts           # créer, enregistrer, supprimer une partie
│  │  ├─ queries.ts           # lire ses parties
│  │  └─ components/          # cible (SVG), écran de jeu, formulaire, historique
│  └─ profil/
├─ components/                # UI partagée (boutons, champs, en-tête…)
├─ config/site.ts             # nom, description et URL du site
├─ lib/                       # auth, base, session, variables d'environnement
└─ proxy.ts                   # redirige les visiteurs non connectés
```

### Le principe du moteur de jeu

Une partie ne stocke que **la liste des fléchettes lancées**, dans l'ordre. Scores, joueur courant, volées annulées et classement sont recalculés en rejouant cette liste (`play()` dans [`engine.ts`](src/features/flechettes/engine.ts)). C'est ce qui rend « Annuler » fiable : on retire simplement la dernière fléchette. Le serveur refait le même calcul à chaque enregistrement, il ne fait pas confiance au navigateur.

Les règles sont couvertes par des tests dans [`engine.test.ts`](src/features/flechettes/engine.test.ts) : à modifier en même temps que les règles.

## Mise en ligne

Chaque push sur `main` déclenche la pipeline GitHub :

```
push main ─► format, lint, types, tests ─► migrations sur une base vide ─► migrations prod ─► déploiement Vercel ─► test de /api/health
```

Si une étape échoue, rien n'est déployé. Pense donc à commiter le dossier `drizzle/` après un `npm run db:generate` : la pipeline vérifie que les migrations correspondent au schéma.

### Configuration (déjà faite, à refaire seulement pour un nouveau projet)

<details>
<summary>Neon, Vercel, secrets GitHub et nom de domaine</summary>

**Neon (base de données)**

1. Projet en région **AWS Europe (Frankfurt)** sur [neon.com](https://neon.com).
2. Copie la **connection string poolée** (`…-pooler…`) : c'est la base de production.

**Vercel (hébergement)**

1. **Add New → Project** et importe le dépôt GitHub.
2. **Settings → Environment Variables** (Production) :

   | Variable             | Valeur                             |
   | -------------------- | ---------------------------------- |
   | `DATABASE_URL`       | URL poolée Neon                    |
   | `BETTER_AUTH_SECRET` | `openssl rand -base64 32`          |
   | `BETTER_AUTH_URL`    | `https://flechettes.ateliervds.fr` |

3. En local : `npx vercel link`, puis récupère `orgId` et `projectId` dans `.vercel/project.json`.
4. Crée un token sur [vercel.com/account/tokens](https://vercel.com/account/tokens).

`vercel.json` désactive les déploiements automatiques de Vercel : c'est la pipeline qui déploie, après les tests.

**Secrets GitHub** (Settings → Secrets and variables → Actions)

| Type     | Nom                 | Valeur                             |
| -------- | ------------------- | ---------------------------------- |
| Secret   | `VERCEL_TOKEN`      | token Vercel                       |
| Secret   | `VERCEL_ORG_ID`     | `orgId`                            |
| Secret   | `VERCEL_PROJECT_ID` | `projectId`                        |
| Secret   | `PROD_DATABASE_URL` | URL Neon de production             |
| Variable | `SITE_URL`          | `https://flechettes.ateliervds.fr` |

**Nom de domaine (OVH)**

1. Vercel → **Settings → Domains** → ajoute `flechettes.ateliervds.fr`.
2. Dans la zone DNS OVH de `ateliervds.fr`, ajoute un `CNAME` pour `flechettes` avec **la valeur donnée par Vercel**.
3. Le certificat HTTPS est automatique une fois le DNS propagé.

</details>

## Bon à savoir

- **Neon gratuit** : la base s'endort après 5 min sans requête et se réveille à la suivante. La première action après une pause est donc un peu plus lente (d'où les indicateurs de chargement).
- **Vercel Hobby** : gratuit pour un usage personnel et non commercial.
