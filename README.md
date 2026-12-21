# Showcases

Extraits choisis de mes projets personnels. Les dépôts complets sont privés : ici, uniquement des modules représentatifs et leurs tests.

| Dossier | Contenu |
|---|---|
| `steara-client/` | Steara, MMORPG 2D en ligne (client Godot, GDScript). Règles pures et testables : reconnexion automatique, qualité de connexion, horloge serveur, plafond d'images par seconde. Tests GUT. |
| `steara-server/` | Steara, serveur autoritaire Node.js / TypeScript en WebSocket. Grille de jeu et contrôle de version du client, avec leurs tests Vitest. |
| `football-predictor-app/` | Application mobile de pronostics : Vue 3, Quasar, Pinia, TypeScript, compilée avec Capacitor. Tests Vitest. |
| `football-predictor-api/` | API Symfony / API Platform : orchestration des prédictions, entités Doctrine, client HTTP du microservice de prédiction (modèle Dixon-Coles, en Python, non publié), tests unitaires. |

Ces projets sont réalisés avec des assistants IA (Claude Code, Codex) : je rédige les tickets techniques, je guide l'implémentation, je relis et je teste.

## Lancer les tests

- `steara-server/` : `npm install && npm test`
- `football-predictor-app/` : `npm install && npm test`
- `steara-client/` : nécessite le projet Godot complet (non publié).
- `football-predictor-api/` : nécessite le projet Symfony complet (non publié).
