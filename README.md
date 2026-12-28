# Walid Animation Studio — Phase 2

Décor d’agence de voyages cartoon en 3D et deux personnages originaux : Hajjah et Conseiller. Three.js 0.164.1 et JavaScript, sans serveur applicatif. Les modèles GLB sont stockés dans `assets/` et chargés via GLTFLoader. Tous les éléments sont originaux et le décor n'est pas une reproduction de l'agence réelle.

## Lancer

Dans GitHub : **Settings → Pages → Deploy from a branch → main → / (root) → Save**. Une fois le déploiement terminé, ouvrez l'URL fournie par GitHub Pages. En local : `python -m http.server 8000` dans le dossier du projet, puis `http://localhost:8000`. Une connexion à jsDelivr et WebGL sont nécessaires. Ne pas ouvrir directement `index.html` via `file://`.

## Commandes

- Glisser : rotation ; molette : zoom ; clic droit : déplacement.
- Touches 1 à 5 : caméras. Espace : lecture/pause du scénario.
- Boutons : jour/nuit, rotation automatique, repères et capture PNG.
- **Lecture** : scène de 20 s, entrée, salut, dialogue mimé, départ vers l'attente. Curseur pour parcourir instantanément la scène ; ↺ pour rejouer.
- **Hajjah / Conseiller** : mode libre. Choisissez une action ; **Déplacer sur le sol** puis cliquez dans la zone libre pour déplacer un personnage. La marche seule est une animation sur place. Le bouton Assis positionne le personnage à une chaise de consultation.

Les personnages ont des hiérarchies articulées (épaules, coudes, poignets, hanches, genoux, tête, yeux et bouche), sans skinning de haute résolution ni synchronisation labiale audio. Les animations sont procédurales et le parcours libre utilise des limites de circulation simples, pas un moteur de navigation complet. Le dialogue est muet.

## Modèles reproductibles

`assets/generate-models.mjs` contient la modélisation procédurale originale. Pour régénérer les deux GLB avec Node.js : `npm install three@0.164.1` puis `node assets/generate-models.mjs`. Aucun autre package n'est requis.

## Prochaine étape

Améliorer les déformations de vêtements, créer un véritable éditeur de timeline multi-pistes, ajouter des accessoires manipulables et un export vidéo.
