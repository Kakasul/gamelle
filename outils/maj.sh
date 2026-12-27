#!/usr/bin/env bash
# Met à jour les données d'aliments. Environ 1,6 Go à télécharger.
set -eu
cd "$(dirname "$0")"
URL=https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz
curl -sL -r 0-200000 "$URL" | zcat 2>/dev/null | head -1 | python3 filtre_france.py > filtre.awk
curl -sL "$URL" | zcat | awk -F'\t' -f filtre.awk > fr.tsv
curl -sLO https://raw.githubusercontent.com/LaurentPortefaix/waistline-ciqual/main/waistline_ciqual.json
python3 1_selection.py
python3 2_fichiers.py
echo "Fini. Change VERSION dans sw.js avant de mettre en ligne."
echo "Tu peux effacer fr.tsv, ok.json, filtre.awk et waistline_ciqual.json."
