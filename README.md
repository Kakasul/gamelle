# Gamelle

Un journal alimentaire libre, pensé pour le téléphone. Pas de compte, pas de pub, pas de serveur : tes repas restent dans ton navigateur.

L'écran se remplit d'un liquide au fil des kcal. Il est vert, puis jaune et orange en approchant de l'objectif, et rouge au-dessus.

<p><img src="captures/1.png" width="200" alt="Accueil : tes habitudes en un appui"> <img src="captures/2.png" width="200" alt="Une phrase devient un repas"> <img src="captures/3.png" width="200" alt="Réglage de la quantité, le niveau monte en direct"> <img src="captures/4.png" width="200" alt="Bilan de la semaine"></p>

## Ce qu'il fait

- Tes aliments habituels du moment sont sur l'accueil : un appui, c'est noté. « Comme hier » reprend tout le repas
- Sinon, une phrase : « 2 œufs et 80 g de pain », puis la touche OK du clavier. Marche aussi à la dictée, sans virgules
- Tu corriges un aliment une fois, le même mot le redonnera ensuite
- 30 000 produits vendus en France et 3 480 aliments bruts de la table Ciqual, même hors ligne et avec des fautes de frappe
- Lecture des codes-barres, en photo ou en direct. 205 000 produits sont inclus, et Open Food Facts répond en ligne pour les autres
- Repas gardés, quantités retenues d'une fois sur l'autre
- Protéines, glucides, lipides, eau, poids, moyenne des 7 derniers jours
- Aliments personnels, export pour tableur, sauvegarde et restauration
- Thèmes clair et sombre, animations coupées si le téléphone le demande

## Le mettre en ligne avec GitHub Pages

1. Crée un dépôt public et envoie tous ces fichiers à la racine.
2. Dans le dépôt, ouvre Settings, puis Pages.
3. Choisis « Deploy from a branch », la branche `main` et le dossier `/ (root)`.
4. Ouvre l'adresse donnée par GitHub sur ton téléphone et ajoute-la à l'écran d'accueil.

Sur iPhone, ajoute l'appli à l'écran d'accueil avant de noter tes repas : Safari et l'icône gardent des données séparées.

## Le modifier

Le code est dans `source/` : `app.js` pour la logique, `liquide.js` pour le liquide (WebGL2, sans bibliothèque), `index.html` pour la structure et les styles. Rien à installer, il suffit de Python :

```sh
python3 outils/construire.py
python3 -m http.server 8000
```

Puis ouvre <http://localhost:8000>. Un double-clic sur `index.html` ne suffit pas, les listes d'aliments ne se chargeraient pas.

`outils/maj.sh` refait les fichiers d'aliments. Il faut `curl`, `awk`, `python3` et environ 1,6 Go de téléchargement.

## À savoir

- Les fiches produits sont remplies par des bénévoles. Les plus incohérentes sont écartées, mais compare avec l'étiquette en cas de doute.
- Les données ne se synchronisent pas entre appareils. Passe par la sauvegarde, en bas du bilan.
- L'estimation d'un repas par photo ou par phrase n'existe que dans la version hébergée par Claude.
- Ce n'est pas un avis médical.

## Inspirations

D'autres journaux libres à connaître : [OpenNutriTracker](https://github.com/simonoppowa/OpenNutriTracker), [FoodYou](https://github.com/maksimowiczm/FoodYou), [Waistline](https://github.com/davidhealey/waistline) et [LibreLog](https://github.com/longestmt/librelog). Gamelle reprend certaines idées de saisie rapide, pas leur code.

## Licence

Code sous [MIT](LICENSE). Données et composants : voir [DONNEES.md](DONNEES.md).
