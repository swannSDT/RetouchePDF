# Mettre le site en ligne (GitHub Pages)

Ce dépôt est une version simplifiée de [BentoPDF](https://github.com/alam00000/bentopdf) :

- page d’accueil simple, en français, adaptée au téléphone et à l’ordinateur ;
- éditeur de texte PDF avec reprise de la police d’origine (voir plus bas) ;
- tout le traitement se fait dans le navigateur : aucun fichier n’est envoyé à un serveur.

## Pourquoi GitHub Pages et pas Cloudflare Pages

Cloudflare Pages refuse les fichiers de plus de 25 Mo. Le convertisseur Word/Excel/PowerPoint
(`libreoffice-wasm/soffice.wasm.gz`, environ 48 Mo) dépasse cette limite. GitHub Pages accepte
jusqu’à 100 Mo par fichier : tout fonctionne tel quel.

## Mise en ligne (une seule fois)

1. Sur GitHub, ouvrez votre dépôt puis **Settings → Pages**. Dans **Source**, choisissez **GitHub Actions**.
2. (Facultatif) Avec un nom de domaine personnalisé, ajoutez dans **Settings → Secrets and variables →
   Actions → Variables** une variable `BASE_URL` vide... ou plutôt de valeur `` (rien). Sans domaine
   personnalisé, il n'y a rien à faire : l'adresse `/nom-du-dépôt/` est utilisée automatiquement.
3. Onglet **Actions** : activez les workflows si GitHub le demande, puis lancez
   **Deploy static content to Pages** (bouton **Run workflow**).
4. Au bout de quelques minutes, le site est disponible à l’adresse
   `https://<votre-nom>.github.io/<nom-du-dépôt>/`.

Ensuite, chaque modification poussée sur la branche `main` remet le site à jour automatiquement.

## Changer le nom du site, le logo, le texte du pied de page

Tout se trouve dans le fichier `.env.site` :

```
VITE_BRAND_NAME=RetouchePDF
VITE_BRAND_LOGO=images/brand-logo.svg
VITE_FOOTER_TEXT=...
VITE_SOURCE_URL=https://github.com/<votre-nom>/<nom-du-dépôt>
```

`VITE_SOURCE_URL` doit pointer vers **votre** dépôt public : la licence AGPL-3.0 impose que le code
source du site soit accessible à ses visiteurs.

## Tester sur son ordinateur

```
npm ci
npm run build:site
npx vite preview
```

## Ce qui a été modifié par rapport à BentoPDF

| Fichier                                                          | Changement                                                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `simple-index.html`, `src/js/home.ts`, `src/css/home.css`        | Nouvelle page d’accueil (6 catégories, recherche, « tous les autres outils »)               |
| `src/js/editcore/font-matcher.js`                                | Reprise de police : équivalents exacts + Google Fonts + indicateur                          |
| `src/js/editcore/core.js`, `app.js`                              | Branchement du point ci-dessus dans l’éditeur                                               |
| `public/fonts/metric/`                                           | Polices libres aux dimensions identiques (Carlito, Caladea, Arimo, Tinos, Cousine, Gelasio) |
| `src/js/logic/edit-pdf-text-page.ts`                             | Astuce d’utilisation au premier lancement sur téléphone                                     |
| `src/js/i18n/i18n.ts`, `vite.config.ts`, `simple-mode-footer.ts` | Site en français uniquement, sans `/fr/` dans les adresses                                  |
| `.github/workflows/static.yml`, `package.json`                   | Script `build:site` utilisé pour la mise en ligne                                           |

## Reprise de la police dans l’éditeur de texte

Un PDF contient souvent une version réduite de ses polices, avec seulement les lettres utilisées.
Quand on tape une lettre absente (É, €, ç…), l’éditeur cherche dans cet ordre :

1. **Un équivalent exact** fourni avec le site : Calibri → Carlito, Cambria → Caladea,
   Arial/Helvetica → Arimo, Times → Tinos, Courier → Cousine, Georgia → Gelasio.
   Les lettres ont exactement la même largeur, la mise en page ne bouge pas.
2. **La même police sur Google Fonts** (Roboto, Open Sans, Montserrat…), téléchargée à la volée.
3. Sinon, une **police approchante** ; un bandeau prévient alors que la différence peut se voir.

Le bandeau en bas de l’écran indique pendant la saisie laquelle de ces solutions est utilisée.
