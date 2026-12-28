# Walid Animation Studio — Phase 1

Un décor d’agence de voyages cartoon en 3D, créé avec Three.js et JavaScript. Aucun serveur applicatif ni installation requise pour l’utilisateur.

## Lancer

Activez **Settings → Pages → Deploy from a branch → main → / (root) → Save** dans GitHub. Une fois le déploiement terminé, ouvrez l’URL indiquée par GitHub Pages. En local, lancez `python -m http.server 8000` depuis le dossier du projet et ouvrez `http://localhost:8000`.

Le navigateur doit prendre en charge WebGL et pouvoir charger Three.js 0.164.1 depuis jsDelivr.

## Commandes

- Glisser : rotation ; molette : zoom ; clic droit : déplacement.
- Touches 1 à 5 : vues d’ensemble, entrée, réception, attente, dessus.
- Boutons : jour/nuit, rotation automatique, repères de personnages et capture PNG.

## Prochaine étape

Ajouter des personnages GLB avec rig et animations, utiliser les repères d’entrée, accueil, attente et conseiller pour positionner les acteurs, puis créer une timeline et un export vidéo.

Le décor est une interprétation fictive de l’agence, sans reproduction du logo officiel.
