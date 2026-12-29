# Walid Animation Studio — Phase 5

Six décors cartoon 3D originaux : agence Walid Voyages, aéroport, lobby d’hôtel, cour stylisée de La Mecque, rue tunisienne avec commerces et voitures, et patio d’une maison tunisienne. Cinq acteurs GLB articulés : Hajjah, Conseiller, Amina, Hadj, Youssef. Les modèles et lieux sont fictifs/stylisés.

## Lancer

[Ouvrir le studio](https://boumiza-1.github.io/cartoon/). En local : `python -m http.server 8000` puis `http://localhost:8000`. Une connexion à jsDelivr et WebGL sont nécessaires. GitHub Pages : main → /.

## Moteur procédural et GPU instancing

Les six décors sont générés en JavaScript à partir de prototypes de géométrie réutilisables (cube unitaire redimensionné, cylindres, sphères et formes extrudées). `compileInstances` regroupe les pièces compatibles en vrais `THREE.InstancedMesh` : une géométrie, un matériau commun et une matrice/couleur par instance. Les transformations des groupes imbriqués, les ombres, les volumes et les couleurs sont conservés. Les textures uniques, matériaux transparents/émissifs, marqueurs et personnages articulés ne sont pas regroupés. Les feuilles animées de l'agence utilisent leurs propres lots locaux.

Résultats structurels mesurés sur les six décors (sans acteurs, éclairage ni passes supplémentaires) :

| Décor | Meshes avant | Meshes/lots après |
| --- | ---: | ---: |
| Agence | 307 | 67 |
| Aéroport | 150 | 21 |
| Hôtel | 144 | 30 |
| La Mecque | 162 | 29 |
| Rue | 192 | 14 |
| Maison | 180 | 23 |
| Total | 1135 | 184 |

1044 instances dans 93 lots GPU, soit environ 84 % d'objets mesh en moins. Ce ne sont pas des mesures de FPS ni des draw calls réels (qui dépendent du cadrage, des ombres et du GPU). Un indicateur affiche le nombre de meshes/lots du décor actif. Ajoutez `?classic=1` à l'URL pour comparer sans instancing GPU, avec les mêmes prototypes de géométrie.

## Réaliser un plan en mode libre

1. Sélectionnez un décor. Le mode libre est actif par défaut.
2. Cliquez directement sur un personnage ou sur son nom. Un point vert indique sa présence. Le cercle bleu sous ses pieds indique la sélection. **Ajouter au décor / Retirer du décor** modifie la distribution.
3. Maintenez les **flèches**, **ZQSD** (AZERTY), **WASD** (QWERTY) ou le pavé directionnel affiché dans la scène pour marcher. Relâchez pour vous arrêter ; le bouton carré ou Espace arrête le personnage. Les directions sont relatives à la caméra. Cliquez sur le sol pour définir une destination : le trajet contourne les obstacles rectangulaires simples.
4. Modifiez la vitesse (0,45 à 2,4 m/s), tournez le personnage à gauche/droite, orientez-le face caméra, cadrez-le ou replacez-le au point de départ. Vous pouvez déplacer un personnage, changer de sélection puis animer l’autre.
5. Choisissez les gestes : repos, marche sur place, salut, parole, écoute, assis (si sièges disponibles), invocation. Un acteur éloigné de sa zone de marche (p. ex. assis) est repositionné avant de se déplacer.
6. **Démo** lance le scénario automatique de 20 secondes (les positions manuelles sont remplacées). Cliquez sur un acteur pour reprendre le mode libre. Les distributions sont conservées pendant la session, pas les positions lors d’un changement de décor.
7. Glissez pour tourner la caméra, molette pour zoomer, clic droit pour déplacer la caméra. Touches 1 à 5 pour les vues. PNG capture le rendu.

Les limites et obstacles statiques sont approximatifs. Pas de collision entre personnages, pas de navigation sur relief, d’enregistrement de la chorégraphie manuelle ni d’export vidéo. Les gestes procéduraux sont muets et les modèles sont articulés hiérarchiquement.

## Code et modèles

- `index.html` : scène agence, interface, caméra, éclairage, rendu.
- `sets.js` : cinq autres décors, configurations, positions, scénarios.
- `instancing.js` : cache de prototypes et compilateur de lots GPU, avec traitement local des éléments animés.
- `characters.js` : GLB, distribution, actions, contrôle manuel, navigation et lecture.
- `assets/` : cinq modèles et `generate-models.mjs` pour les régénérer (`npm install three@0.164.1`, puis `node assets/generate-models.mjs`).
