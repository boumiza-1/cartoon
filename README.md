# Walid Animation Studio — Phase 4

Six décors cartoon 3D originaux : agence Walid Voyages, aéroport, lobby d’hôtel, cour stylisée de La Mecque, rue tunisienne avec commerces et voitures, et patio d’une maison tunisienne. Cinq acteurs GLB articulés : Hajjah, Conseiller, Amina, Hadj, Youssef. Les modèles et lieux sont fictifs/stylisés.

## Lancer

[Ouvrir le studio](https://boumiza-1.github.io/cartoon/). En local : `python -m http.server 8000` puis `http://localhost:8000`. Une connexion à jsDelivr et WebGL sont nécessaires. GitHub Pages : main → /.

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
- `characters.js` : GLB, distribution, actions, contrôle manuel, navigation et lecture.
- `assets/` : cinq modèles et `generate-models.mjs` pour les régénérer (`npm install three@0.164.1`, puis `node assets/generate-models.mjs`).
