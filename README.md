# LB ACH

Application de trésorerie de la Chapelle Luther Bonamoussadi (ACH). Elle s'installe sur un téléphone Android depuis le navigateur et fonctionne sans connexion.

Les données saisies (adhérents, contributions, dépenses) restent **sur le téléphone**. Ce dépôt ne contient que le programme : aucun nom, aucun montant.

## Ce que fait l'application

- Saisie des contributions et des dépenses, en espèces, par Orange Money ou « à recevoir »
- Saisie par liste collée ou dictée, feuille de mensuelle, montant global à détailler
- Rapport du trésorier de chaque mensuelle, listes par rubrique, relevé par adhérent, situation de caisse, état de passation, en PDF et en Word
- Sauvegarde dans un fichier à ranger hors du téléphone, et restauration

## Organisation du dépôt

| Dossier | Contenu |
| --- | --- |
| `src/` | Le programme : `app.html` (écrans), `core.js` (calculs et documents), gabarits de la page et du fonctionnement hors connexion |
| `static/` | Icônes, polices, bibliothèques PDF et Word, manifeste d'installation |
| `docs/` | L'application assemblée, servie par GitHub Pages. Ne pas modifier à la main |
| `build.py` | Assemble `src/` et `static/` dans `docs/` |
| `tools/` | Outil de dessin des icônes |

## Publier une nouvelle version

```
python3 build.py
git add -A
git commit -m "Description du changement"
git push
```

GitHub Pages sert le dossier `docs/` de la branche `main`. À l'ouverture suivante, les téléphones affichent « Nouvelle version disponible ».

Chaque assemblage calcule un numéro de version à partir du contenu. Les données déjà saisies sur les téléphones ne sont pas touchées par une mise à jour.

## Précaution

Avant toute mise à jour importante, faire une sauvegarde depuis l'application : Réglages, puis « Faire une sauvegarde ».
