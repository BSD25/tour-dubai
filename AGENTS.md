# Coordination des agents — Marina Vertex

Ce fichier définit cinq **rôles de travail** pour permettre à plusieurs agents ou contributeurs de traiter des lots de travail indépendants. Les rôles ne sont pas des agents autonomes actuellement démarrés. Les tâches prêtes à déléguer sont détaillées dans `docs/ROADMAP.md`, et les limites dans `docs/QUALITY_REPORT.md`.

## Agent 1 — Architecture & BIM
Périmètre : gabarits, proportions, contraintes de circulation et nomenclature des espaces. Livrables : `src/data.js`, `src/geometry.js`, hypothèses dans `docs/CONCEPT.md`. Interdiction : présenter une visualisation comme un plan d'exécution ou un BIM réglementaire.

## Agent 2 — Visualisation 3D
Périmètre : scène Three.js, bâtiments, détails, textures procédurales, caméras, performances. Livrable : `src/scene.js`. Contraintes : appareils mobiles, pas de ressources privées, gestion du WebGL indisponible.

## Agent 3 — UX & Frontend
Périmètre : navigation, composants, accessibilité et responsive. Livrables : `index.html`, `src/main.js`, `src/styles.css`. Vérifier navigation clavier, état des boutons, lisibilité et erreurs réseau.

## Agent 4 — Économie & Environnement
Périmètre : hypothèses d'exploitation, tableaux de surfaces, rationalisation des matériaux, ordre de grandeur d'énergie et de coûts. Livrable : `docs/CONCEPT.md`. **Aucun chiffre de rendement financier non sourcé ou non calculé.** Distinguer CAPEX, OPEX, revenus, risques et hypothèses.

## Agent 5 — QA, DevOps & Sécurité
Périmètre : tests, CI, revue des dépendances, contrôle de non-régression. Livrables : `tests/`, `.github/workflows/ci.yml`, `README.md`. Revue systématique avant fusion.

## Stratégie de branches
Une branche par domaine : `feature/architecture`, `feature/scene`, `feature/ux`, `feature/economics`, `feature/qa`. PR obligatoires pour les changements de `main` lorsque les protections GitHub sont configurées. Éviter les modifications concurrentes au même fichier. Chaque PR précise les objectifs, tests et limites.

## Définition de terminé
- Le projet se lance via serveur HTTP local.
- `npm run check` passe : syntaxe et tests automatisés.
- Chaque changement fonctionnel est documenté.
- Les affirmations sur la faisabilité sont explicitement qualifiées.
- Les vues ensemble, bureaux, résidences, commerces et rooftops sont testées manuellement.