#!/bin/sh
# Publie une nouvelle version de LB ACH : assemble, enregistre, envoie le code (main) et le site (gh-pages).
# Usage : ./publier.sh "Description du changement"
set -e
[ -n "$1" ] || { echo 'Usage : ./publier.sh "Description du changement"'; exit 1; }
python3 build.py
git add -A
git commit -m "$1"
git push origin main
git push origin "$(git subtree split --prefix docs main)":refs/heads/gh-pages --force
echo "Publié. Les téléphones afficheront « Nouvelle version disponible » à la prochaine ouverture."
