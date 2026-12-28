# Walid Animation Studio — Phase 3

Quatre décors cartoon 3D originaux : agence Walid Voyages, aéroport, lobby d’hôtel et cour stylisée de La Mecque. Cinq acteurs GLB avec articulations : Hajjah, Conseiller, Amina (hijab et tenue couvrante), Hadj (qamis, coiffe et barbe), Youssef (voyageur avec sac à dos). Les modèles et lieux sont fictifs/stylisés ; la Kaaba et la mosquée ne constituent pas un relevé architectural.

## Lancer

[Ouvrir le studio](https://boumiza-1.github.io/cartoon/). En local : `python -m http.server 8000`, puis `http://localhost:8000`. Une connexion à jsDelivr et WebGL sont nécessaires. Pour publier depuis le dépôt : Settings → Pages → main → / (root).

## Choisir un décor et des acteurs

1. Décors : choisissez l’un des quatre lieux dans le sélecteur.
2. Personnages : choisissez un acteur. Le point vert indique sa présence. **Ajouter au décor / Retirer du décor** modifie la distribution du lieu courant sans supprimer le modèle.
3. Sélectionnez une action ou **Déplacer sur le sol** puis cliquez dans une zone de circulation libre. La marche seule anime sur place. Assis est disponible dans les décors comportant des sièges. Invocation permet le geste de prière.
4. **Lecture** lance un scénario de 20 secondes propre au décor ; faites glisser le curseur ou rejouez. Les personnages peuvent participer à plusieurs décors. Les distributions sont mémorisées pendant la session ; les positions reviennent à leur disposition initiale à chaque changement de décor.
5. Glisser pour tourner la caméra, molette pour zoomer, clic droit pour déplacer. Touches 1 à 5 pour les vues, espace pour lecture/pause. PNG capture le rendu.

Le déplacement libre utilise des limites et obstacles simples, sans moteur de navigation ou collision entre personnages. Les scénarios sont muets et les gestes procéduraux. Les personnages ont des articulations hiérarchiques, pas un skinning de studio haute résolution. Pas encore d’export vidéo ni de sauvegarde permanente des projets.

## Code et modèles

- `index.html` : scène agence, interface, caméra, éclairage, rendu.
- `sets.js` : autres décors, configurations, positions, scénarios.
- `characters.js` : chargement GLB, distribution, actions, déplacement et lecture.
- `assets/` : cinq modèles et `generate-models.mjs` pour les régénérer (`npm install three@0.164.1`, puis `node assets/generate-models.mjs`).
