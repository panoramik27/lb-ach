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
| `docs/` | L'application assemblée, copiée telle quelle sur la branche `gh-pages`. Ne pas modifier à la main |
| `build.py` | Assemble `src/` et `static/` dans `docs/` |
| `publier.sh` | Assemble et met en ligne une nouvelle version |
| `tools/` | Outil de dessin des icônes |

## Publier une nouvelle version

```
./publier.sh "Description du changement"
```

Le script assemble l'application, enregistre le changement, envoie le code sur la branche `main` et le contenu de `docs/` sur la branche `gh-pages`, que GitHub Pages sert à l'adresse https://panoramik27.github.io/lb-ach/. À l'ouverture suivante, les téléphones affichent « Nouvelle version disponible ».

Chaque assemblage calcule un numéro de version à partir du contenu. Les données déjà saisies sur les téléphones ne sont pas touchées par une mise à jour.

## Précaution

Avant toute mise à jour importante, faire une sauvegarde depuis l'application : Réglages, puis « Faire une sauvegarde ».
