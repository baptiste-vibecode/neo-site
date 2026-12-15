# Neo. — site vitrine

Onepage statique (HTML/CSS/JS, aucun build). Tout le site est dans `public/`.

- `public/index.html` : la page
- `public/style.css` : thème sombre, effets de lumière
- `public/main.js` : intro (le N tremble puis explose), pluie d'emojis, halos des cartes
- `public/assets/` : logo N (vecteur maître), favicon, police Zalando Sans

## Voir en local
Ouvrir `public/index.html` dans le navigateur, ou `npx wrangler dev`.

## Mettre en ligne (Cloudflare Workers)
```
npx wrangler deploy
```
Ou, depuis le dashboard Cloudflare : Workers & Pages → Create → Import a repository → choisir ce dépôt GitHub. Commande de déploiement : `npx wrangler deploy`. Chaque push sur `main` redéploie.

## Astuces
- Cliquer sur le N en haut à gauche relance une pluie d'emojis.
- Pour passer un projet de « Soon » à « Live », remplacer le `<div class="card soon">` par un `<a class="card live" href="...">` (comme Neo Note).
- Les emojis sont ceux du système : Apple sur iPhone/Mac, Microsoft sur Windows.
