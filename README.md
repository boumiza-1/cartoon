# Walid Animation Studio — Phase 9 — Director

Sept décors 3D originaux : agence Walid Voyages, aéroport, lobby d’hôtel, cour stylisée de La Mecque, rue tunisienne avec commerces et voitures, patio d’une maison tunisienne, et ruelle Premium inspirée de Sidi Bou Saïd. Cinq acteurs GLB articulés : Hajjah, Conseiller, Amina, Hadj, Youssef. Les modèles et lieux sont fictifs/stylisés.

## Lancer

[Ouvrir le studio](https://boumiza-1.github.io/cartoon/). En local : `python -m http.server 8000` puis `http://localhost:8000`. Une connexion à jsDelivr et WebGL sont nécessaires. GitHub Pages : main → /.

## Moteur procédural et GPU instancing

Les décors sont générés en JavaScript à partir de prototypes de géométrie réutilisables (cube unitaire redimensionné, cylindres, sphères et formes extrudées). `compileInstances` regroupe les pièces compatibles en vrais `THREE.InstancedMesh` : une géométrie, un matériau commun et une matrice/couleur par instance. Les transformations des groupes imbriqués, les ombres, les volumes et les couleurs sont conservés. Les textures uniques, matériaux transparents/émissifs, marqueurs et personnages articulés ne sont pas regroupés. Les feuilles animées de l'agence utilisent leurs propres lots locaux.

Résultats structurels mesurés sur les six décors initiaux (sans acteurs, éclairage ni passes supplémentaires) :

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

## Ruelle Premium et météo

[Ouvrir directement la ruelle](https://boumiza-1.github.io/cartoon/?scene=premium). Original 3D inspiré de l'architecture tunisienne : murs texturés avec relief, pavage irrégulier, arcades en pierre, portes bleues ouvragées, grilles métalliques, escalier, pots, bougainvilliers. Les textures sont générées procéduralement, les milliers d’éléments de feuillage/fleurs utilisent des instances GPU. Les pièces répétées sont compilées en lots ; la porte mobile conserve son propre repère de transformation.

Le bouton **Pluie** est disponible dans la ruelle Premium, la rue et le patio. La ruelle Premium est le décor ouvert par défaut et démarre sous la pluie : 1450 gouttes animées en espace 3D, cercles d'impact, éclairage et brouillard modifiés, matériaux humides avec rugosité variable, et une flaque avec réflexion planaire réactive à la caméra. On peut désactiver la pluie ou changer jour/nuit. Les personnages peuvent marcher dans l’allée, traverser la porte à charnière réelle quand elle est ouverte, monter et descendre les marches (hauteur réelle programmée), puis entrer dans un patio d’environ 10 × 9 m avec fontaine et bancs. Les boutons **Frapper à la porte** et **Ouvrir / Fermer la porte** déplacent le personnage jusqu’au seuil et déclenchent une animation du bras. **Monter / descendre** mène au pied ou au palier de l’escalier. **Sélection multiple** sélectionne les deux premiers acteurs présents ; cliquez sur les noms pour ajuster le groupe. Les flèches, les clics sol, les gestes et **Assis** s’appliquent à la sélection ; les acteurs se dirigent vers des sièges distincts, en privilégiant le même banc. Les contrôles de caméra proposent l’escalier, la porte, le patio et la vue du dessus. Les portes décoratives secondaires ne sont pas interactives. Le rendu est une interprétation 3D procédurale, non une reproduction de la photo de référence. Il n'y a pas de simulation physique de l'eau ni de collision pluie/architecture ou de son. Les performances WebGL dépendent du matériel.

## Director : réaliser une prise

Le bouton **Studio** ouvre la Timeline, le Rigging et la capture. Les actions de la version précédente restent disponibles.

- **Timeline** : cliquez sur Enregistrer, déplacez les acteurs, changez les poses, le cadrage, les gestes, la porte et la météo, puis arrêtez. Les matrices des cinq acteurs et leurs articulations, la caméra et l'état de la scène sont échantillonnés à 10 Hz pendant 90 secondes au maximum. Lecture et interpolation quaternionique des rotations ; **Mode libre** revient aux commandes du studio.
- **Images clés** : posez les acteurs/caméra, choisissez un instant et une piste (tout, acteur sélectionné ou caméra), puis cliquez sur + Clé. Plusieurs clés sont interpolées. Les prises appartiennent au décor actuel. JSON permet d'enregistrer puis de réimporter la prise ; WebM capture la vidéo en temps réel, sans audio, avec MediaRecorder si le navigateur le permet.
- **Rigging** : choisissez l'acteur puis une articulation et ses rotations locales X/Y/Z. Commandes bouche, sourire, clignement et sourcils. Les matériaux ont une microtexture de peau et un réglage de réflectance des yeux. **IK** : activez la main gauche/droite et réglez sa cible XYZ dans l'espace du personnage. Un solveur analytique à deux segments calcule l'épaule et le coude ; les poignées de porte utilisent ce solveur pendant l'interaction. Les gestes libres ont une transition courte entre poses.
- **Mocap** : cliquez Activer la caméra et autorisez le flux vidéo. MediaPipe Tasks Vision 0.10.14 (modèles Pose/Face Landmarker téléchargés à la demande) calcule les points du corps et du visage **dans le navigateur** ; la caméra n'est pas envoyée à un serveur et aucun audio n'est demandé. Le suivi est limité à un acteur sélectionné et aux directions des membres, ainsi qu'aux commandes faciales disponibles. Enregistrez dans Timeline pour conserver la capture. Le bouton Arrêter coupe la caméra. Le suivi avec une vraie webcam nécessite un essai sur un appareil compatible.

Les GLB existants sont des maillages articulés hiérarchiquement, et non des personnages photoréalistes avec peau skinnée, poids de déformation et véritables 52 morph targets. La capture de mouvement est une première version de retargeting, sans calibration de hauteur, déplacement racine ni correction de contact des pieds. Blender/Rigify et Mixamo restent des pistes pour importer plus tard des personnages et clips professionnels ; aucune dépendance à Higgsfield ou Google Flow. Le rendu WebM dépend de WebGL, des codecs et de la puissance du navigateur.

## Réaliser un plan en mode libre

1. Sélectionnez un décor. Le mode libre est actif par défaut.
2. Cliquez directement sur un personnage ou sur son nom. Un point vert indique sa présence. Le cercle bleu sous ses pieds indique la sélection. **Ajouter au décor / Retirer du décor** modifie la distribution.
3. Maintenez les **flèches**, **ZQSD** (AZERTY), **WASD** (QWERTY) ou le pavé directionnel affiché dans la scène pour marcher. Relâchez pour vous arrêter ; le bouton carré ou Espace arrête le personnage. Les directions sont relatives à la caméra. Cliquez sur le sol pour définir une destination : le trajet contourne les obstacles rectangulaires simples.
4. Modifiez la vitesse (0,45 à 2,4 m/s), tournez le personnage à gauche/droite, orientez-le face caméra, cadrez-le ou replacez-le au point de départ. Vous pouvez déplacer un personnage, changer de sélection puis animer l’autre.
5. Choisissez les gestes : repos, marche sur place, salut, parole, écoute, assis (si sièges disponibles), invocation. Un acteur éloigné de sa zone de marche (p. ex. assis) est repositionné avant de se déplacer.
6. **Démo** lance le scénario automatique de 20 secondes (les positions manuelles sont remplacées). Cliquez sur un acteur pour reprendre le mode libre. Les distributions sont conservées pendant la session, pas les positions lors d’un changement de décor.
7. Glissez pour tourner la caméra, molette pour zoomer, clic droit pour déplacer la caméra. Touches 1 à 5 pour les vues. PNG capture le rendu.

Les limites et obstacles statiques sont approximatifs. Pas de collision complète entre personnages ; hauteur de l’escalier Premium programmée (pas de moteur physique intégral), pas d’enregistrement de la chorégraphie manuelle ni d’export vidéo. Les gestes procéduraux sont muets et les modèles sont articulés hiérarchiquement.

## Code et modèles

- `index.html` : scène agence, interface, caméra, éclairage, rendu.
- `sets.js` : cinq autres décors, configurations, positions, scénarios.
- `premium.js` : ruelle détaillée, textures et végétation procédurales.
- `weather.js` : pluie, impacts, flaque et transition d’humidité.
- `studio.js` : Timeline, capture, images clés, export et commandes du réalisateur.
- `rig-tools.js` : cinématique inverse et retargeting.
- `mocap.js` : suivi caméra facultatif.
- `instancing.js` : cache de prototypes et compilateur de lots GPU, avec traitement local des éléments animés.
- `characters.js` : GLB, distribution, actions, contrôle manuel, navigation et lecture.
- `assets/` : cinq modèles et `generate-models.mjs` pour les régénérer (`npm install three@0.164.1`, puis `node assets/generate-models.mjs`).

## Director 10 — portrait anatomique Hajjah

Le visage utilise la topologie humaine CC0 de MakeHuman (base.obj et african-female-old.target, explicitement publiés CC0 en septembre 2020). La tête et le haut du cou sont extraits, retopologie subdivisée, puis les rides, teintes, cheveux et foulard sont générés localement. Les commandes existantes animent les yeux, l'ouverture de bouche, le sourire et la tête. Le bouton **Gros plan visage** cadre directement le visage. Le corps et les autres acteurs restent ceux de Director 9. Il s'agit d'un personnage stylisé semi-réaliste, pas d'un scan photoréaliste ni d'une simulation complète de tissu.

Sources CC0 : https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj et https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/targets/macrodetails/african-female-old.target ; https://creativecommons.org/publicdomain/zero/1.0/.
